import { setContext } from "svelte";
import type { BeancountController } from "../../controller";
import { BeancountControllerKey } from "../../controller/context";
import { ContextKey } from "../../domain/context";
import { ClockKey } from "../../domain/components/dashboard/clock";

export function provideStudioPresentation(controller: BeancountController) {
  setContext(BeancountControllerKey, controller);
  setContext(ContextKey, controller.presentation);
  setContext(ClockKey, controller.clock);
}
