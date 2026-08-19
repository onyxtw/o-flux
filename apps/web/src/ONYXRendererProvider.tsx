import React, { createContext, useContext, useState } from "react";
import UniverseCanvas from "./components/UniverseCanvas";
import ChartPanel from "./components/ChartPanel";

type RenderConfig = any;

const ONYXContext = createContext({
  renderRequest: (cfg: RenderConfig) => {}
});

export function ONYXRendererProvider({ children }: { children: React.ReactNode }) {
  const [renders, setRenders] = useState<RenderConfig[]>([]);

  const renderRequest = (cfg: RenderConfig) => {
    if (!cfg?.id || !cfg?.title || !cfg?.type) {
      console.warn("Invalid ONYX render request", cfg);
      return;
    }
    setRenders(prev => [...prev, cfg]);
  };

  // 暴露到 window 方便 demo 呼叫
  if (typeof window !== "undefined") {
    // @ts-ignore
    window.onyxContext = { renderRequest };
  }

  return (
    <ONYXContext.Provider value={{ renderRequest }}>
      {children}
      <div id="onyx-render-root" style={{ position: "fixed", inset: 0, pointerEvents: "none" }}>
        {renders.map(cfg => {
          switch (cfg.type) {
            case "3D":
              return <div key={cfg.id} style={{ width: 400, height: 300, pointerEvents: "auto" }}>
                <UniverseCanvas config={cfg} />
              </div>;
            case "chart":
              return <div key={cfg.id} style={{ width: 400, height: 200, pointerEvents: "auto" }}>
                <ChartPanel config={cfg} />
              </div>;
            default:
              return <div key={cfg.id}>{cfg.title}</div>;
          }
        })}
      </div>
    </ONYXContext.Provider>
  );
}

export const useONYX = () => useContext(ONYXContext);
