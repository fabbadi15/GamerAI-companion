import React, { useState, useEffect } from 'react';

export const CustomCursor: React.FC = () => {
    const [position, setPosition] = useState({ x: -100, y: -100 });
    const [isHovering, setIsHovering] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isVisible) setIsVisible(true);
            setPosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseOver = (e: MouseEvent) => {
            if ((e.target as HTMLElement).closest('a, button, input, textarea, [role="button"], [role="menuitem"]')) {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };
        
        const handleMouseLeave = () => {
            setIsVisible(false);
        };

        window.addEventListener('mousemove', handleMouseMove);
        document.body.addEventListener('mouseover', handleMouseOver);
        document.documentElement.addEventListener('mouseleave', handleMouseLeave);


        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            document.body.removeEventListener('mouseover', handleMouseOver);
            document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [isVisible]);
    
    // Hide cursor on touch devices to avoid it getting stuck on screen
    useEffect(() => {
        const handleTouchStart = () => {
            setIsVisible(false);
        };
        window.addEventListener('touchstart', handleTouchStart);
        return () => window.removeEventListener('touchstart', handleTouchStart);
    }, []);

    // By using transform for positioning and applying different transition durations,
    // we create a smooth trailing effect for the outline.
    const outlineStyle: React.CSSProperties = {
        transform: `translate(${position.x}px, ${position.y}px) scale(${isHovering ? 1.5 : 1})`,
        opacity: isHovering ? 0.5 : (isVisible ? 1 : 0),
    };

    const dotStyle: React.CSSProperties = {
        transform: `translate(${position.x}px, ${position.y}px) scale(${isHovering ? 0 : 1})`,
        opacity: isVisible ? 1 : 0,
    };

    return (
        <div className="hidden md:block">
            <div
                style={outlineStyle}
                className="fixed top-0 left-0 w-8 h-8 rounded-full border-2 border-purple-400 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300 ease-out z-[9999]"
            />
            <div
                style={dotStyle}
                className="fixed top-0 left-0 w-2 h-2 rounded-full bg-cyan-400 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-100 ease-out z-[9999]"
            />
        </div>
    );
};
