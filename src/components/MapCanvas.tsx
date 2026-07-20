import React, { useEffect, useRef, useState } from 'react';
import { City, Landmark, Driver, Ride } from '../types';
import { Point } from '../utils/mapUtils';
import { MapPin, Navigation, Info } from 'lucide-react';

interface MapCanvasProps {
  city: City;
  pickup: Landmark | null;
  dropoff: Landmark | null;
  activeRide: Ride | null;
  nearbyDrivers: Driver[];
  onSelectLocation: (type: 'pickup' | 'dropoff', landmark: Landmark) => void;
  driverPosition: Point | null;
  activeRoute: Point[];
}

export default function MapCanvas({
  city,
  pickup,
  dropoff,
  activeRide,
  nearbyDrivers,
  onSelectLocation,
  driverPosition,
  activeRoute
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredLandmark, setHoveredLandmark] = useState<Landmark | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // Handle ResizeObserver to update canvas width/height dynamically
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 300),
          height: Math.max(height, 400)
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Animation ticks for pulses and drifting idle drivers
  const animationRef = useRef<number | null>(null);
  const [pulseScale, setPulseScale] = useState(1);
  const [driftOffset, setDriftOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let tick = 0;
    const animate = () => {
      tick += 1;
      setPulseScale(1 + Math.sin(tick * 0.05) * 0.15);
      
      // Minor slow drift offset for idle drivers to simulate breathing/moving traffic
      setDriftOffset({
        x: Math.sin(tick * 0.02) * 5,
        y: Math.cos(tick * 0.015) * 5
      });

      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Draw the simulation onto the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear and set scale
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    
    // Background - Slate City Grid Theme
    ctx.fillStyle = '#0f172a'; // dark deep slate slate-900
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    // Grid Coordinates mapping helper
    // Maps standard 1000x1000 grid to current canvas pixel dimensions
    const mapX = (x: number) => (x / 1000) * dimensions.width;
    const mapY = (y: number) => (y / 1000) * dimensions.height;

    // Draw scenic water bodies/rivers for specific cities
    if (city.id === 'delhi') {
      // Yamuna River on the east side
      ctx.beginPath();
      ctx.moveTo(mapX(800), mapY(0));
      ctx.bezierCurveTo(mapX(750), mapY(300), mapX(820), mapY(700), mapX(780), mapY(1000));
      ctx.lineWidth = 45;
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)'; // darker slate blue-950/blue-800
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(mapX(800), mapY(0));
      ctx.bezierCurveTo(mapX(750), mapY(300), mapX(820), mapY(700), mapX(780), mapY(1000));
      ctx.lineWidth = 15;
      ctx.strokeStyle = '#1e3a8a'; // dark blue
      ctx.stroke();
    } else if (city.id === 'mumbai') {
      // Arabian sea on the west/south side
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(mapX(150), 0);
      ctx.bezierCurveTo(mapX(180), mapY(300), mapX(240), mapY(700), mapX(320), mapY(900));
      ctx.lineTo(mapX(320), mapY(1000));
      ctx.lineTo(0, mapY(1000));
      ctx.closePath();
      ctx.fillStyle = 'rgba(15, 32, 66, 0.4)';
      ctx.fill();

      // Bandra-Worli Sea Link Bridge support line
      ctx.beginPath();
      ctx.moveTo(mapX(280), mapY(550));
      ctx.lineTo(mapX(320), mapY(650));
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.6)';
      ctx.stroke();
    } else if (city.id === 'bangalore') {
      // Big lakes like Bellandur/Ulsoor lake representation
      ctx.beginPath();
      ctx.arc(mapX(680), mapY(550), 45, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 32, 66, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mapX(480), mapY(420), 20, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 32, 66, 0.3)';
      ctx.fill();
    } else if (city.id === 'hyderabad') {
      // Hussain Sagar Lake in the center
      ctx.beginPath();
      ctx.ellipse(mapX(550), mapY(480), 55, 45, Math.PI * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 32, 66, 0.4)';
      ctx.fill();
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (city.id === 'pune') {
      // Mula Mutha river merging
      ctx.beginPath();
      ctx.moveTo(mapX(0), mapY(450));
      ctx.lineTo(mapX(420), mapY(480));
      ctx.lineTo(mapX(1000), mapY(380));
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#1e3a8a';
      ctx.stroke();
    }

    // Draw Grid Roads
    ctx.strokeStyle = '#1e293b'; // slate-800 for roads
    ctx.lineWidth = 8;
    
    // Draw horizontal major avenues
    const mainRoadsY = [150, 350, 500, 680, 850];
    for (const ry of mainRoadsY) {
      ctx.beginPath();
      ctx.moveTo(0, mapY(ry));
      ctx.lineTo(dimensions.width, mapY(ry));
      ctx.stroke();
    }

    // Draw vertical major avenues
    const mainRoadsX = [180, 350, 500, 650, 820];
    for (const rx of mainRoadsX) {
      ctx.beginPath();
      ctx.moveTo(mapX(rx), 0);
      ctx.lineTo(mapX(rx), dimensions.height);
      ctx.stroke();
    }

    // Draw sub-grid lines
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)'; // slate-800 faint
    ctx.lineWidth = 3;
    const subRoadsY = [80, 240, 420, 590, 760, 930];
    for (const ry of subRoadsY) {
      ctx.beginPath();
      ctx.moveTo(0, mapY(ry));
      ctx.lineTo(dimensions.width, mapY(ry));
      ctx.stroke();
    }
    const subRoadsX = [80, 260, 420, 580, 740, 900];
    for (const rx of subRoadsX) {
      ctx.beginPath();
      ctx.moveTo(mapX(rx), 0);
      ctx.lineTo(mapX(rx), dimensions.height);
      ctx.stroke();
    }

    // Draw active booked trip route path (glowing green/blue)
    if (activeRoute.length > 0) {
      // Route background glow shadow
      ctx.beginPath();
      ctx.moveTo(mapX(activeRoute[0].x), mapY(activeRoute[0].y));
      for (let i = 1; i < activeRoute.length; i++) {
        ctx.lineTo(mapX(activeRoute[i].x), mapY(activeRoute[i].y));
      }
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)'; // green shadow glow
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Sharp glowing core line
      ctx.beginPath();
      ctx.moveTo(mapX(activeRoute[0].x), mapY(activeRoute[0].y));
      for (let i = 1; i < activeRoute.length; i++) {
        ctx.lineTo(mapX(activeRoute[i].x), mapY(activeRoute[i].y));
      }
      ctx.strokeStyle = '#10b981'; // emerald green route line
      ctx.lineWidth = 4;
      ctx.lineDashOffset = 0;
      ctx.stroke();
    }

    // Draw Landmarks (clickable points)
    city.landmarks.forEach((landmark) => {
      const lx = mapX(landmark.x);
      const ly = mapY(landmark.y);

      const isHovered = hoveredLandmark?.id === landmark.id;
      const isPickup = pickup?.id === landmark.id;
      const isDropoff = dropoff?.id === landmark.id;

      // Draw pulse ripple on hovered, pickup, or dropoff landmarks
      if (isHovered || isPickup || isDropoff) {
        ctx.beginPath();
        ctx.arc(lx, ly, isHovered ? 25 * pulseScale : 18 * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = isPickup 
          ? 'rgba(59, 130, 246, 0.15)' // Blue for pickup
          : isDropoff 
          ? 'rgba(239, 68, 68, 0.15)'  // Red for dropoff
          : 'rgba(241, 245, 249, 0.12)'; // White for hover
        ctx.fill();
      }

      // Draw node center
      ctx.beginPath();
      ctx.arc(lx, ly, isHovered ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = isPickup 
        ? '#3b82f6' // pickup blue
        : isDropoff 
        ? '#ef4444' // dropoff red
        : '#f1f5f9'; // normal slate-100
      ctx.fill();

      // Landmark border ring
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Landmark Label Text Box
      if (isHovered || isPickup || isDropoff) {
        ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
        const label = landmark.name;
        const textWidth = ctx.measureText(label).width;

        // Label bg box
        ctx.fillStyle = isPickup 
          ? '#1e3a8a' 
          : isDropoff 
          ? '#7f1d1d' 
          : '#1e293b';
        ctx.fillRect(lx - textWidth / 2 - 8, ly - 32, textWidth + 16, 20);

        // Border
        ctx.strokeStyle = isPickup 
          ? '#3b82f6' 
          : isDropoff 
          ? '#ef4444' 
          : '#475569';
        ctx.lineWidth = 1;
        ctx.strokeRect(lx - textWidth / 2 - 8, ly - 32, textWidth + 16, 20);

        // Label Text
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(label, lx, ly - 18);
      } else {
        // Simple elegant tiny text for background labels
        ctx.font = '9px system-ui, sans-serif';
        ctx.fillStyle = '#64748b'; // slate-500
        ctx.textAlign = 'center';
        ctx.fillText(landmark.name, lx, ly + 15);
      }
    });

    // Draw Nearby Idle/Drifting Drivers (only if not currently active on a ride)
    if (!activeRide || activeRide.status === 'searching' || activeRide.status === 'idle') {
      nearbyDrivers.forEach((driver) => {
        // Calculate coordinate with minor dynamic drift to look alive!
        const dx = mapX(driver.x) + (driver.isMoving ? driftOffset.x : 0);
        const dy = mapY(driver.y) + (driver.isMoving ? driftOffset.y : 0);

        // Draw tiny driver dot
        ctx.beginPath();
        ctx.arc(dx, dy, 7, 0, Math.PI * 2);
        ctx.fillStyle = driver.vehicleType === 'auto'
          ? '#eab308' // Yellow Auto-rickshaw
          : driver.vehicleType === 'moto'
          ? '#f97316' // Orange Moto
          : driver.vehicleType === 'go'
          ? '#a855f7' // Purple Go hatchback
          : driver.vehicleType === 'premier'
          ? '#06b6d4' // Teal Sedan
          : '#ec4899'; // Pink SUV XL
        ctx.fill();

        // Draw black border ring
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw vehicle emoji symbol
        ctx.font = '10px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let emoji = '🚗';
        if (driver.vehicleType === 'auto') emoji = '🛺';
        if (driver.vehicleType === 'moto') emoji = '🏍️';
        ctx.fillText(emoji, dx, dy);
      });
    }

    // Draw Active Driver moving in real-time along the path
    if (activeRide && activeRide.driver && driverPosition) {
      const rx = mapX(driverPosition.x);
      const ry = mapY(driverPosition.y);

      // Pulse ring under active vehicle
      ctx.beginPath();
      ctx.arc(rx, ry, 22 * pulseScale, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fill();

      // Vehicle body shadow
      ctx.beginPath();
      ctx.arc(rx + 2, ry + 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fill();

      // Vehicle solid circle marker representing GPS car
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981'; // Green for matched active ride
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw vehicle icon inside the circle
      ctx.font = '12px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let emoji = '🚗';
      if (activeRide.vehicleType === 'auto') emoji = '🛺';
      if (activeRide.vehicleType === 'moto') emoji = '🏍️';
      ctx.fillText(emoji, rx, ry);

      // Driver tag overhead
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.fillStyle = '#0f172a';
      const driverNameText = `${activeRide.driver.name.split(' ')[0]} (OTP: ${activeRide.otp})`;
      const tw = ctx.measureText(driverNameText).width;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - tw/2 - 6, ry - 28, tw + 12, 14);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx - tw/2 - 6, ry - 28, tw + 12, 14);

      ctx.fillStyle = '#0f172a';
      ctx.fillText(driverNameText, rx, ry - 21);
    }
  }, [dimensions, city, pickup, dropoff, activeRide, nearbyDrivers, hoveredLandmark, pulseScale, driftOffset, driverPosition, activeRoute]);

  // Handle map cursor move and check for landmark hover
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCursorPos({ x, y });

    // Map pixel back to 1000x1000 coordinate system
    const mapGridX = (x / dimensions.width) * 1000;
    const mapGridY = (y / dimensions.height) * 1000;

    // Search for any landmark close to cursor (within 35 units on the grid)
    const threshold = 35;
    const found = city.landmarks.find((landmark) => {
      const dx = landmark.x - mapGridX;
      const dy = landmark.y - mapGridY;
      return Math.sqrt(dx * dx + dy * dy) < threshold;
    });

    setHoveredLandmark(found || null);
  };

  // Handle map click to select pickup or dropoff landmarks easily
  const handleCanvasClick = () => {
    if (hoveredLandmark) {
      if (!pickup) {
        onSelectLocation('pickup', hoveredLandmark);
      } else if (!dropoff && hoveredLandmark.id !== pickup.id) {
        onSelectLocation('dropoff', hoveredLandmark);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[400px] bg-slate-950 overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseMove={handleMouseMove}
        onClick={handleCanvasClick}
        className={`w-full h-full cursor-default ${hoveredLandmark ? 'cursor-pointer' : ''}`}
        id="uber-map-canvas"
      />

      {/* Floating City Info Tag */}
      <div className="absolute top-4 left-4 z-10 px-3 py-2 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-lg flex items-center gap-2.5 max-w-[280px]">
        <Navigation className="w-4 h-4 text-blue-600 animate-pulse" />
        <div>
          <div className="text-xs font-bold text-slate-900 font-display">{city.name}</div>
          <div className="text-[10px] text-slate-500 font-medium truncate">{city.description}</div>
        </div>
      </div>

      {/* Interactive Map Overlay Help Tip */}
      <div className="absolute bottom-4 left-4 z-10 px-3 py-1.5 bg-white/90 backdrop-blur text-[10px] text-slate-600 border border-slate-200 rounded-lg shadow-sm flex items-center gap-1.5 pointer-events-none font-medium">
        <Info className="w-3.5 h-3.5 text-blue-600" />
        <span>Click on any node to select **Pickup** and **Dropoff**</span>
      </div>
    </div>
  );
}
