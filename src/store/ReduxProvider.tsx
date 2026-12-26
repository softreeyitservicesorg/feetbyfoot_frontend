"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Provider } from "react-redux";
import { store } from "./index";
import { hydrateCart } from "./slices/cart.slice";

// useLayoutEffect runs before every useEffect (including useCartSync),
// but after hydration, so there is no server/client mismatch.
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function ReduxProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const done = useRef(false);
  useIsoLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    store.dispatch(hydrateCart());
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
