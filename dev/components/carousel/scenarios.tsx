import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const ROOMS = ["Kitchen", "Garden"];

const Rooms = () => (
  <Carousel loop class="w-64">
    <CarouselContent class="h-32">
      {ROOMS.map((room) => (
        <CarouselItem aria-label={room}>{room}</CarouselItem>
      ))}
    </CarouselContent>
    <CarouselDots />
  </Carousel>
);

export default defineScenarios({
  component: "Carousel",
  scenarios: [
    {
      id: "dots",
      title: "A dot per slide; a press on the second shows it",
      render: Rooms,
      steps: [{ press: { role: "tab", name: "Go to slide 2" } }],
    },
    {
      id: "swipe",
      title: "A swipe to the left shows the next slide",
      render: Rooms,
      steps: [{ drag: { role: "group", name: "Kitchen", by: { x: -120, y: 0 }, stepMs: 16 } }],
    },
  ],
});
