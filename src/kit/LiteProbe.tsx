import { useEffect, useState } from "react";

/** Smallest possible OTTY Lite island, used to check React rendering and hydration. */
export default function LiteProbe() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return (
    <output data-lite-probe data-hydrated={hydrated ? "true" : "false"}>
      OTTY Lite probe
    </output>
  );
}
