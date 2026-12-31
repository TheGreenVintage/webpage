"use client";

import React, { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";

type Counter = {
  value: number;
  description: string;
};

type Props = {
  counters: readonly Counter[];
};

export default function Counters({ counters }: Props) {
  const [hasBeenSeen, setHasBeenSeen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        setHasBeenSeen(true);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );

    observer.observe(sectionRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bd-fact-area-four">
      <div className="bd-custom-container">
        <div className="bd-fact-area-four-bg gray-bg pt-110 pb-85">
          <div className="container">
            {counters && (
              <div className="row">
                {counters.map((counter, num) => (
                  <div key={num} className="col-lg-3 col-sm-6">
                    <div className="bd-fact mb-30">
                      <div className="bd-fact-inner">
                        <h2 className="bd-fact-title">
                          <span className="">
                            <CountUp end={hasBeenSeen ? counter.value : 0} />
                          </span>
                        </h2>
                        <span className="bd-fact-subtitle">
                          {counter.description}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
