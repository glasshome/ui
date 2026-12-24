import {
  type Accessor,
  type Component,
  createContext,
  createSignal,
  Show,
  omit,
  createEffect,
} from "solid-js";
import { useRequired } from "../lib/context.js";
import { type ComponentProps } from "@solidjs/web";
import { cn } from "../lib/utils.js";

type LoadingStatus = "idle" | "loading" | "loaded" | "error";

interface AvatarContextValue {
  status: Accessor<LoadingStatus>;
  report: (status: LoadingStatus) => void;
}

const AvatarContext = createContext<AvatarContextValue>();

function useAvatar(): AvatarContextValue {
  const ctx = useRequired(AvatarContext, "An avatar part", "Avatar");
  return ctx;
}

const FALLBACK =
  "glass flex size-full items-center justify-center rounded-full font-semibold [--glass-tone:var(--primary)]";

const Avatar: Component<ComponentProps<"span">> = (props) => {
  const rest = omit(props, "class");
  const [status, setStatus] = createSignal<LoadingStatus>("idle");
  const ctx: AvatarContextValue = {
    status,
    report: setStatus,
  };
  return (
    <AvatarContext value={ctx}>
      <span
        data-slot="avatar"
        class={cn("relative flex size-10 shrink-0 overflow-hidden rounded-full", props.class)}
        {...rest}
      />
    </AvatarContext>
  );
};

const AvatarImage: Component<ComponentProps<"img">> = (props) => {
  const ctx = useAvatar();
  const rest = omit(props, "class");
  const [status, setStatus] = createSignal<LoadingStatus>("idle");

  // A detached probe, so the photo replaces the fallback only once it has decoded.
  createEffect(
    () => props.src,
    (src) => {
      if (!src) return void setStatus("error");
      let live = true;
      const probe = document.createElement("img");
      const settle = (next: LoadingStatus) => () => live && setStatus(next);
      setStatus("loading");
      if (typeof props.crossorigin === "string") probe.crossOrigin = props.crossorigin;
      if (typeof props.referrerpolicy === "string") probe.referrerPolicy = props.referrerpolicy;
      probe.onload = settle("loaded");
      probe.onerror = settle("error");
      probe.src = src;
      return () => {
        live = false;
      };
    },
  );
  createEffect(status, (next) => {
    if (next !== "idle") ctx.report(next);
  });

  return (
    <Show when={status() === "loaded"}>
      <img data-slot="avatar-image" class={cn("aspect-square size-full", props.class)} {...rest} />
    </Show>
  );
};

const AvatarFallback: Component<ComponentProps<"span">> = (props) => {
  const ctx = useAvatar();
  const rest = omit(props, "class");
  return (
    <Show when={ctx.status() !== "loaded"}>
      <span
        data-slot="avatar-fallback"
        class={props.class ? cn(FALLBACK, props.class) : FALLBACK}
        {...rest}
      />
    </Show>
  );
};

export { Avatar, AvatarFallback, AvatarImage };
