"use client";

import Image from "next/image";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import styles from "./HeroSlideshow.module.css";

const SLIDES = [
    {
        src: "/art/art-06.jpg",
        alt: "An impressionist painting of a pagoda among blossoming trees",
        caption: "Pagoda and gardens",
    },
    {
        src: "/art/art-01.webp",
        alt: "A sunlit impressionist view of Paris rooftops and the river",
        caption: "Riverside cityscape",
    },
    {
        src: "/art/art-02.jpg",
        alt: "An impressionist view of a Venetian canal and its buildings",
        caption: "Canal in Venice",
    },
    {
        src: "/art/art-08.jpg",
        alt: "An impressionist painting of gabled houses along a canal",
        caption: "Houses by the canal",
    },
    {
        src: "/art/art-10.jpg",
        alt: "An impressionist view of a church and village beside the water",
        caption: "Village by the river",
    },
    {
        src: "/art/art-05.jpg",
        alt: "An impressionist painting of a tree-lined boulevard at dusk",
        caption: "Evening boulevard",
    },
] as const;

const INTERVAL_MS = 4500;
const TRANSITION_MS = 700;
const RESUME_DELAY_MS = 6000;
const SWIPE_THRESHOLD_PX = 45;
const SWIPE_ANGLE_GUARD = 1.3;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type Direction = 1 | -1;

type State = {
    current: number;
    outgoing: number | null;
    ready: boolean;
    token: number;
    direction: Direction;
};

type Action =
    | { type: "go"; index: number; direction: Direction; reducedMotion: boolean; token: number }
    | { type: "ready"; token: number }
    | { type: "settle"; token: number };

const initialState: State = { current: 0, outgoing: null, ready: false, token: 0, direction: 1 };

function nextIndex(index: number, delta: number) {
    return (index + delta + SLIDES.length) % SLIDES.length;
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "go": {
            if (action.index === state.current && state.outgoing === null) return state;
            if (action.reducedMotion) {
                return { current: action.index, outgoing: null, ready: true, token: action.token, direction: action.direction };
            }
            return { current: action.index, outgoing: state.current, ready: false, token: action.token, direction: action.direction };
        }
        case "ready":
            return state.token === action.token && !state.ready ? { ...state, ready: true } : state;
        case "settle":
            return state.token === action.token ? { ...state, outgoing: null } : state;
        default:
            return state;
    }
}

function subscribeToReducedMotion(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerReducedMotionSnapshot() {
    return false;
}

export default function HeroSlideshow() {
    const [state, dispatch] = useReducer(reducer, initialState);
    const [pausedUntil, setPausedUntil] = useState(0);
    const currentRef = useRef(0);
    const tokenRef = useRef(0);
    const pointerRef = useRef<{ id: number; x: number; y: number } | null>(null);
    const readyTimeoutRef = useRef<number | null>(null);
    const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotionSnapshot, getServerReducedMotionSnapshot);

    const go = useCallback((index: number, direction: Direction = 1) => {
        const token = tokenRef.current + 1;
        tokenRef.current = token;
        currentRef.current = index;

        if (readyTimeoutRef.current !== null) {
            window.clearTimeout(readyTimeoutRef.current);
            readyTimeoutRef.current = null;
        }

        dispatch({
            type: "go",
            index,
            direction,
            reducedMotion: window.matchMedia(REDUCED_MOTION_QUERY).matches,
            token,
        });

        // Safety net: start the slide even if the load event never lands.
        readyTimeoutRef.current = window.setTimeout(() => {
            readyTimeoutRef.current = null;
            dispatch({ type: "ready", token });
        }, 500);
    }, []);

    const markReady = useCallback((token: number) => {
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => dispatch({ type: "ready", token }));
        });
    }, []);

    const pauseAuto = useCallback(() => {
        setPausedUntil(Date.now() + RESUME_DELAY_MS);
    }, []);

    const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointerRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }, []);

    const handlePointerUp = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const start = pointerRef.current;
            pointerRef.current = null;
            if (!start || start.id !== event.pointerId) return;

            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy) * SWIPE_ANGLE_GUARD) return;

            const direction: Direction = dx < 0 ? 1 : -1;
            pauseAuto();
            go(nextIndex(currentRef.current, direction), direction);
        },
        [go, pauseAuto],
    );

    const handlePointerCancel = useCallback(() => {
        pointerRef.current = null;
    }, []);

    const handleKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLDivElement>) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const direction: Direction = event.key === "ArrowLeft" ? -1 : 1;
            pauseAuto();
            go(nextIndex(currentRef.current, direction), direction);
        },
        [go, pauseAuto],
    );

    useEffect(() => {
        if (reducedMotion) return;

        let intervalId: number | undefined;
        const wait = Math.max(0, pausedUntil - Date.now());
        const start = () => {
            intervalId = window.setInterval(() => go(nextIndex(currentRef.current, 1), 1), INTERVAL_MS);
        };
        const timeoutId = window.setTimeout(start, wait);

        return () => {
            window.clearTimeout(timeoutId);
            if (intervalId !== undefined) window.clearInterval(intervalId);
        };
    }, [go, pausedUntil, reducedMotion]);

    useEffect(() => {
        if (state.outgoing === null || !state.ready) return;
        const id = window.setTimeout(() => dispatch({ type: "settle", token: state.token }), TRANSITION_MS + 80);
        return () => window.clearTimeout(id);
    }, [state.outgoing, state.ready, state.token]);

    useEffect(() => {
        return () => {
            if (readyTimeoutRef.current !== null) window.clearTimeout(readyTimeoutRef.current);
        };
    }, []);

    const slide = SLIDES[state.current];
    const directionClass = state.direction === 1 ? styles.forward : styles.backward;
    const incomingClass = [styles.slide, styles.incoming, directionClass, state.outgoing === null || state.ready ? styles.ready : ""].filter(Boolean).join(" ");
    const outgoingClass = [styles.slide, styles.outgoing, directionClass, state.ready ? styles.exiting : ""].filter(Boolean).join(" ");

    return (
        <div
            className={styles.root}
            role="group"
            aria-roledescription="carousel"
            aria-label="Architectural paintings. Swipe or use the left and right arrow keys to change painting."
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onKeyDown={handleKeyDown}
        >
            <div className={`${styles.stage} ${styles.edgeFade}`}>
                {state.outgoing !== null && (
                    <div className={outgoingClass} aria-hidden="true">
                        <Image
                            src={SLIDES[state.outgoing].src}
                            alt=""
                            fill
                            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 90vw, 47vw"
                            className={styles.image}
                        />
                    </div>
                )}
                <div key={state.token} className={incomingClass} role="group" aria-roledescription="slide" aria-label={`${state.current + 1} of ${SLIDES.length}: ${slide.caption}`}>
                    <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        sizes="(max-width: 700px) 100vw, (max-width: 1100px) 90vw, 47vw"
                        preload={state.token === 0}
                        className={styles.image}
                        onLoad={() => markReady(state.token)}
                        onError={() => markReady(state.token)}
                    />
                </div>
            </div>

            <p className={styles.srOnly} aria-live="polite">Painting {state.current + 1} of {SLIDES.length}: {slide.caption}</p>
        </div>
    );
}
