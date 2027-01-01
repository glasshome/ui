import {
  children,
  type Component,
  createMemo,
  createContext,
  merge,
  Show,
  useContext,
} from "solid-js";
import { type JSX } from "@solidjs/web";
import { Toaster as SolidSonner, toast as sonnerToast } from "solid-sonner";
import {
  ALERT_CLASS,
  ALERT_CONTENT_CLASS,
  ALERT_DESCRIPTION_CLASS,
  ALERT_ICON_BG_CLASS,
  ALERT_TITLE_CLASS,
  alertIconBgStyle,
} from "../lib/alert-tones.js";
import { glassToneText } from "../lib/glass-tone.js";
import { createIsMobile } from "../lib/use-is-mobile.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";

type ToastId = string | number;
type ToastPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "top-center"
  | "bottom-center";
type ToastOffset =
  | string
  | number
  | {
      top?: string | number;
      right?: string | number;
      bottom?: string | number;
      left?: string | number;
    };
type ToastMessage = JSX.Element | string;

interface ToastOptions {
  description?: ToastMessage;
  action?: { label: string; onClick: () => void };
  duration?: number;
  id?: ToastId;
}

interface ToasterProps {
  theme?: "light" | "dark" | "system";
  position?: ToastPosition;
  offset?: ToastOffset;
  mobileOffset?: ToastOffset;
  closeButton?: boolean;
}

type ToastKind = "success" | "error" | "warning" | "info" | "message";

const KIND_TONE: Record<ToastKind, string | null> = {
  success: "var(--success)",
  error: "var(--destructive)",
  warning: "var(--warning)",
  info: "var(--primary)",
  message: null,
};

const KIND_ICON: Record<ToastKind, string | null> = {
  success: "lucide:circle-check",
  error: "lucide:octagon-alert",
  warning: "lucide:triangle-alert",
  info: "lucide:info",
  message: null,
};

const PLAIN_MS = 5000;
const ATTENTION_MS = 9000;

/* No backdrop-blur on toasts: sonner animates transform, and backdrop-filter on
 * a transform-animated element renders solid black mid-animation in Chromium.
 * The opaque --card base gives the glass look with nothing to blur. Toned and
 * neutral toasts are the same .glass material with a stronger lift. */
const TONE_TOAST_CLASS = "glass glass-tint [--glass-lift:0.5]";
const NEUTRAL_TOAST_CLASS =
  "glass [--glass-tone:var(--foreground)] [--glass-wash:6%] [--glass-glow:0%] [--glass-drop:0%] [--glass-edge:color-mix(in_srgb,var(--foreground)_16%,transparent)] [--glass-lift:0.5]";

/* A toast body is a function child, so it renders inside the Toaster and reads its context. */
const CloseButtonContext = createContext<() => boolean>(() => false);

const ToastBody: Component<{
  id: ToastId;
  kind: ToastKind;
  title: ToastMessage;
  options: ToastOptions;
}> = (props) => {
  const text = useUiText();
  const closeButton = useContext(CloseButtonContext);
  const tone = () => KIND_TONE[props.kind];
  const watermarkGlyph = createMemo((): JSX.Element | null => {
    const toneIcon = KIND_ICON[props.kind];
    return toneIcon ? <Icon icon={toneIcon} width={112} height={112} /> : null;
  });
  const title = children(() => props.title);
  const description = children(() => props.options.description);

  return (
    <div
      data-slot="toast"
      data-top-layer
      role={props.kind === "error" ? "alert" : "status"}
      class={cn(
        ALERT_CLASS,
        tone() ? TONE_TOAST_CLASS : NEUTRAL_TOAST_CLASS,
        "w-[356px] max-w-[calc(100vw-2rem)]",
      )}
      style={tone() ? { "--glass-tone": tone() as string, color: "var(--foreground)" } : undefined}
    >
      <Show when={tone() && watermarkGlyph()}>
        <span
          class={ALERT_ICON_BG_CLASS}
          style={alertIconBgStyle(tone() as string)}
          aria-hidden="true"
        >
          {watermarkGlyph()}
        </span>
      </Show>
      <div class={ALERT_CONTENT_CLASS}>
        <Show when={title()}>
          <p
            class={ALERT_TITLE_CLASS}
            style={tone() ? { color: glassToneText(tone() as string) } : undefined}
          >
            {title()}
          </p>
        </Show>
        <Show when={description()}>
          <div class={ALERT_DESCRIPTION_CLASS}>{description()}</div>
        </Show>
      </div>
      <Show when={props.options.action}>
        {(action) => (
          <div class="relative z-10 flex shrink-0 items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                action().onClick();
                sonnerToast.dismiss(props.id);
              }}
            >
              {action().label}
            </Button>
          </div>
        )}
      </Show>
      <Show when={closeButton()}>
        <div class="relative z-10 flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon"
            aria-label={text("ui.toast.close")}
            onClick={() => sonnerToast.dismiss(props.id)}
          >
            <Icon icon="lucide:x" />
          </Button>
        </div>
      </Show>
    </div>
  );
};

/* solid-sonner types its custom body as an element but inserts it as a child, so a function renders under the Toaster's context. */
const deferred = (body: () => JSX.Element): JSX.Element => body as unknown as JSX.Element;

const show =
  (kind: ToastKind) =>
  (message: ToastMessage, options: ToastOptions = {}): ToastId => {
    const attention = kind === "error" || options.action !== undefined;
    return sonnerToast.custom(
      (id) => deferred(() => <ToastBody id={id} kind={kind} title={message} options={options} />),
      {
        unstyled: true,
        id: options.id,
        duration: options.duration ?? (attention ? ATTENTION_MS : PLAIN_MS),
      },
    );
  };

const toast = Object.assign(
  (message: ToastMessage, options?: ToastOptions) => show("message")(message, options),
  {
    success: show("success"),
    error: show("error"),
    warning: show("warning"),
    info: show("info"),
    dismiss: (id?: ToastId): void => {
      sonnerToast.dismiss(id);
    },
  },
);

const Toaster: Component<ToasterProps> = (rawProps) => {
  const isMobile = createIsMobile();
  const props = merge({ closeButton: false }, rawProps);
  const position = (): ToastPosition =>
    props.position ?? (isMobile() ? "top-center" : "bottom-right");
  return (
    <CloseButtonContext value={() => props.closeButton}>
      <SolidSonner
        theme={props.theme}
        position={position()}
        offset={props.offset}
        mobileOffset={props.mobileOffset}
        gap={8}
        visibleToasts={3}
        class="toaster group [font-family:inherit]!"
        toastOptions={{ unstyled: true }}
      />
    </CloseButtonContext>
  );
};

export { Toaster, toast };
export type { ToastId, ToastOffset, ToastOptions, ToasterProps, ToastPosition };
