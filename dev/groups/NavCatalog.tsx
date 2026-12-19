import { createSignal } from "solid-js";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  StepIndicator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../src/solid";
import { Icon } from "../../src/solid/icon.js";
import { CatalogGroup, Specimen } from "../CatalogKit";

export function NavCatalog() {
  const [tab, setTab] = createSignal("overview");

  return (
    <CatalogGroup id="cat-nav" title="Navigation">
      <Specimen name="Tabs" state={`value: ${tab()}`} span={2}>
        <Tabs value={tab()} onChange={setTab} class="w-full">
          <TabsList>
            <TabsTrigger value="overview">
              <Icon icon="lucide:layout-dashboard" width={16} height={16} />
              Overview
            </TabsTrigger>
            <TabsTrigger value="activity">
              <Icon icon="lucide:activity" width={16} height={16} />
              Activity
            </TabsTrigger>
            <TabsTrigger value="settings" disabled>
              <Icon icon="lucide:settings" width={16} height={16} />
              Settings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" class="text-muted-foreground text-sm">
            At-a-glance status for the whole home.
          </TabsContent>
          <TabsContent value="activity" class="text-muted-foreground text-sm">
            Recent events, newest first.
          </TabsContent>
          <TabsContent value="settings" class="text-muted-foreground text-sm">
            (disabled trigger)
          </TabsContent>
        </Tabs>
      </Specimen>

      <Specimen name="Accordion">
        <Accordion collapsible defaultValue={["item-1"]} class="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>Is it accessible?</AccordionTrigger>
            <AccordionContent class="text-muted-foreground">
              Yes. It follows the WAI-ARIA disclosure pattern.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Is it themed?</AccordionTrigger>
            <AccordionContent class="text-muted-foreground">
              Entirely via design tokens, no hardcoded colors.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Specimen>

      <Specimen name="Pagination">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Specimen>

      <Specimen name="StepIndicator" state="step 2 of 4">
        <StepIndicator count={4} index={1} />
      </Specimen>
    </CatalogGroup>
  );
}
