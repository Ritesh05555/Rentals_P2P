import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { registerLoadingHandlers } from "../api/client";
import Loader from "../components/Loader";

const LoadingContext = createContext({ loading: false });

export function LoadingProvider({ children }) {
  const [count, setCount] = useState(0);

  const start = useCallback(() => setCount((c) => c + 1), []);
  const stop = useCallback(() => setCount((c) => Math.max(0, c - 1)), []);

  registerLoadingHandlers(start, stop);

  const value = useMemo(() => ({ loading: count > 0 }), [count]);

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {count > 0 && <Loader />}
    </LoadingContext.Provider>
  );
}

export const useLoading = () => useContext(LoadingContext);