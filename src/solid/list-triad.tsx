import { Match, Switch } from "solid-js";
import { type JSX } from "@solidjs/web";

export function ListTriad(props: {
  state: "loading" | "empty" | "loaded";
  skeleton: JSX.Element;
  empty: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <Switch>
      <Match when={props.state === "loading"}>{props.skeleton}</Match>
      <Match when={props.state === "empty"}>{props.empty}</Match>
      <Match when={props.state === "loaded"}>{props.children}</Match>
    </Switch>
  );
}
