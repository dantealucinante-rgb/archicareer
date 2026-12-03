"use client";

import Image from "next/image";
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
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type State = {
    current: number;
    outgoing: number | null;
    ready: boolean;
    token: number;
};

type Action =
    | { type: "go"; index: number; reducedMotion: boolean; token: number }
    | { type: "ready"; token: number }
    | { type: "settle"; token: number };

const initialState: State = { current: 0, outgoing: null, ready: false, token: 0 };

function nextIndex(index: number, delta: number) {
    return (index + delta + SLIDES.length) % SLIDES.length;
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "go": {
            if (action.index === state.current && state.outgoing === null) return state;
            if (action.reducedMotion) {
                return { current: action.index, outgoing: null, ready: true, token: action.token };
            }
            return { current: action.index, outgoing: state.current, ready: false, token: action.token };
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
    const settleRef = useRef<number | null>(null);
    const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotionSnapshot, getServerReducedMotionSnapshot);

    const go = useCallback((index: number) => {
        const token = tokenRef.current + 1;
        tokenRef.current = token;
        currentRef.current = index;

        if (settleRef.current !== null) {
            window.clearTimeout(settleRef.current);
            settleRef.current = null;
        }

        dispatch({
            type: "go",
            index,
            reducedMotion: window.matchMedia(REDUCED_MOTION_QUERY).matches,
            token,
        });
    }, []);

    const markReady = useCallback((token: number) => {
        window.requestAnimationFrame(() => {
            dispatch({ type: "ready", token });
            if (settleRef.current !== null) window.clearTimeout(settleRef.current);
            settleRef.current = window.setTimeout(() => dispatch({ type: "settle", token }), TRANSITION_MS + 80);
        });
    }, []);

    const pauseAuto = useCallback(() => {
        setPausedUntil(Date.now() + RESUME_DELAY_MS);
    }, []);

    const selectSlide = useCallback(
        (index: number) => {
            pauseAuto();
            go(index);
        },
        [go, pauseAuto],
    );

    const stepSlide = useCallback(
        (delta: number) => {
            pauseAuto();
            go(nextIndex(currentRef.current, delta));
        },
        [go, pauseAuto],
    );

    useEffect(() => {
        if (reducedMotion) return;

        let intervalId: number | undefined;
        const wait = Math.max(0, pausedUntil - Date.now());
        const start = () => {
            intervalId = window.setInterval(() => go(nextIndex(currentRef.current, 1)), INTERVAL_MS);
        };
        const timeoutId = window.setTimeout(start, wait);

        return () => {
            window.clearTimeout(timeoutId);
            if (intervalId !== undefined) window.clearInterval(intervalId);
        };
    }, [go, pausedUntil, reducedMotion]);

    useEffect(() => {
        return () => {
            if (settleRef.current !== null) window.clearTimeout(settleRef.current);
        };
    }, []);

    const slide = SLIDES[state.current];
    const incomingClass = [styles.incoming, state.outgoing === null || state.ready ? styles.ready : ""].filter(Boolean).join(" ");

    return (
        <div className={styles.root} role="group" aria-roledescription="carousel" aria-label="Architectural paintings">
            <div className={styles.stage}>
                {state.outgoing !== null && (
                    <div className={`${styles.slide} ${styles.outgoing} ${state.ready ? styles.outgoingFading : ""}`} aria-hidden="true">
                        <Image
                            src={SLIDES[state.outgoing].src}
                            alt=""
                            fill
                            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 90vw, 47vw"
                            className={styles.image}
                        />
                    </div>
                )}
                <div key={state.token} className={`${styles.slide} ${incomingClass}`} role="group" aria-roledescription="slide" aria-label={`${state.current + 1} of ${SLIDES.length}: ${slide.caption}`}>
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

            <div className={styles.bar}>
                <p className={styles.caption}>
                    <span className={styles.captionCount}>{String(state.current + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}</span>
                    <span>{slide.caption}</span>
                </p>

                <div className={styles.controls}>
                    <div className={styles.indicators} aria-label="Choose a painting">
                        {SLIDES.map((item, index) => (
                            <button
                                key={item.src}
                                type="button"
                                className={`${styles.indicator} ${index === state.current ? styles.indicatorActive : ""}`}
                                aria-label={`Go to painting ${index + 1}: ${item.caption}`}
                                aria-current={index === state.current ? "true" : undefined}
                                onClick={() => selectSlide(index)}
                            />
                        ))}
                    </div>
                    <div className={styles.arrows}>
                        <button type="button" className={styles.navButton} aria-label="Previous painting" onClick={() => stepSlide(-1)}>
                            <span aria-hidden="true">←</span>
                        </button>
                        <button type="button" className={styles.navButton} aria-label="Next painting" onClick={() => stepSlide(1)}>
                            <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </div>
            </div>

            <p className={styles.srOnly} aria-live="polite">Painting {state.current + 1} of {SLIDES.length}: {slide.caption}</p>
        </div>
    );
}
