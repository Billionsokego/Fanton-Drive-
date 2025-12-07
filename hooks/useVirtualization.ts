
import { useState, useEffect, useLayoutEffect, RefObject } from 'react';

interface UseVirtualizationProps<T> {
    itemCount: number;
    parentRef: RefObject<T>;
    estimateSize: (index: number) => number;
    overscan?: number;
}

export const useVirtualization = <T extends HTMLElement>({
    itemCount,
    parentRef,
    estimateSize,
    overscan = 5,
}: UseVirtualizationProps<T>) => {
    const [scrollTop, setScrollTop] = useState(0);
    const [parentHeight, setParentHeight] = useState(0);

    const handleScroll = () => {
        if (parentRef.current) {
            setScrollTop(parentRef.current.scrollTop);
        }
    };

    useLayoutEffect(() => {
        if (parentRef.current) {
            handleScroll();
            parentRef.current.addEventListener('scroll', handleScroll, { passive: true });
            return () => parentRef.current?.removeEventListener('scroll', handleScroll);
        }
    }, [parentRef]);
    
    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            if (entries[0]) {
                setParentHeight(entries[0].contentRect.height);
            }
        });
        if (parentRef.current) {
            resizeObserver.observe(parentRef.current);
        }
        return () => resizeObserver.disconnect();
    }, [parentRef]);

    const { virtualItems, totalHeight, startIndex, endIndex } = (() => {
        const measurements: { start: number, end: number, size: number }[] = [];
        let totalHeight = 0;

        for (let i = 0; i < itemCount; i++) {
            const size = estimateSize(i);
            const start = totalHeight;
            const end = start + size;
            measurements.push({ start, end, size });
            totalHeight = end;
        }

        let startIndex = 0;
        while (startIndex < itemCount && measurements[startIndex].end < scrollTop) {
            startIndex++;
        }

        let endIndex = startIndex;
        while (endIndex < itemCount && measurements[endIndex].start < scrollTop + parentHeight) {
            endIndex++;
        }

        startIndex = Math.max(0, startIndex - overscan);
        endIndex = Math.min(itemCount - 1, endIndex + overscan);

        const virtualItems = [];
        for (let i = startIndex; i <= endIndex; i++) {
            virtualItems.push({
                index: i,
                start: measurements[i].start,
                size: measurements[i].size,
            });
        }
        
        return { virtualItems, totalHeight, startIndex, endIndex };
    })();

    return {
        virtualItems,
        totalHeight,
        startIndex,
        endIndex,
    };
};