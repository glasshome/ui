import { type JSX } from "@solidjs/web";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogHead,
} from "../../src/solid/responsive-dialog.js";

export function InDialog(props: { children: JSX.Element }) {
  return (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Scenario" />
        {props.children}
      </DialogContent>
    </Dialog>
  );
}

export function InSheet(props: { children: JSX.Element }) {
  return (
    <ResponsiveDialog defaultOpen>
      <ResponsiveDialogContent>
        <ResponsiveDialogBody>
          <ResponsiveDialogHead icon="mdi:cog" title="Scenario" />
          {props.children}
        </ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
