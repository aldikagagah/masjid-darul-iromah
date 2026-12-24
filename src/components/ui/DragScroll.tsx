"use client";

import { useRef, useState, useEffect, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DragScrollProps {
  children: ReactNode;
  className?: string;
}

export function DragScroll({ children, className }: DragScrollProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const dragCandidate = useRef(false);
  const dragMoved = useRef(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    dragCandidate.current = true;
    dragMoved.current = false;
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    dragCandidate.current = false;
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    dragCandidate.current = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragMoved.current = false;
    }, 100);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragCandidate.current || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const distance = x - startX;
    if (!isDragging && Math.abs(distance) < 5) return;

    setIsDragging(true);
    dragMoved.current = true;
    e.preventDefault();
    const walk = distance * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  // Prevent default drag text/image behavior when dragging the container
  useEffect(() => {
    const preventDragHandler = (e: DragEvent) => {
      e.preventDefault();
    };

    const currentRef = scrollRef.current;
    if (currentRef) {
      currentRef.addEventListener("dragstart", preventDragHandler);
    }

    return () => {
      if (currentRef) {
        currentRef.removeEventListener("dragstart", preventDragHandler);
      }
    };
  }, []);

  return (
    <div
      ref={scrollRef}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onClickCapture={(event) => {
        if (dragMoved.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      className={cn(
        "flex overflow-x-auto scrollbar-hide select-none",
        isDragging ? "cursor-grabbing snap-none" : "cursor-grab snap-x snap-mandatory",
        className
      )}
    >
      {children}
    </div>
  );
}
