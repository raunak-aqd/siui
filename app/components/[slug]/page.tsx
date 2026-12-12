import { ArrowLeft } from "@/lib/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";

import AccordionSpecimen from "../../../components/specimens/accordion";
import AlertDialogSpecimen from "../../../components/specimens/alert-dialog";
import AlertSpecimen from "../../../components/specimens/alert";
import AspectRatioSpecimen from "../../../components/specimens/aspect-ratio";
import AttachmentSpecimen from "../../../components/specimens/attachment";
import AvatarSpecimen from "../../../components/specimens/avatar";
import BadgeSpecimen from "../../../components/specimens/badge";
import BreadcrumbSpecimen from "../../../components/specimens/breadcrumb";
import BubbleSpecimen from "../../../components/specimens/bubble";
import ButtonGroupSpecimen from "../../../components/specimens/button-group";
import ButtonSpecimen from "../../../components/specimens/button";
import CalendarSpecimen from "../../../components/specimens/calendar";
import CardSpecimen from "../../../components/specimens/card";
import CarouselSpecimen from "../../../components/specimens/carousel";
import ChartSpecimen from "../../../components/specimens/chart";
import CheckboxSpecimen from "../../../components/specimens/checkbox";
import CodeBlockSpecimen from "../../../components/specimens/code-block";
import CollapsibleSpecimen from "../../../components/specimens/collapsible";
import ComboboxSpecimen from "../../../components/specimens/combobox";
import CommandSpecimen from "../../../components/specimens/command";
import ContextMenuSpecimen from "../../../components/specimens/context-menu";
import DataTableSpecimen from "../../../components/specimens/data-table";
import DatePickerSpecimen from "../../../components/specimens/date-picker";
import DialogSpecimen from "../../../components/specimens/dialog";
import DirectionSpecimen from "../../../components/specimens/direction";
import DrawerSpecimen from "../../../components/specimens/drawer";
import DropdownMenuSpecimen from "../../../components/specimens/dropdown-menu";
import EmptySpecimen from "../../../components/specimens/empty";
import FieldSpecimen from "../../../components/specimens/field";
import HoverCardSpecimen from "../../../components/specimens/hover-card";
import InputGroupSpecimen from "../../../components/specimens/input-group";
import InputOtpSpecimen from "../../../components/specimens/input-otp";
import InputSpecimen from "../../../components/specimens/input";
import ItemSpecimen from "../../../components/specimens/item";
import KbdSpecimen from "../../../components/specimens/kbd";
import LabelSpecimen from "../../../components/specimens/label";
import MarkerSpecimen from "../../../components/specimens/marker";
import MenubarSpecimen from "../../../components/specimens/menubar";
import MessageScrollerSpecimen from "../../../components/specimens/message-scroller";
import MessageSpecimen from "../../../components/specimens/message";
import NativeSelectSpecimen from "../../../components/specimens/native-select";
import NavigationMenuSpecimen from "../../../components/specimens/navigation-menu";
import PaginationSpecimen from "../../../components/specimens/pagination";
import PopoverSpecimen from "../../../components/specimens/popover";
import ProgressSpecimen from "../../../components/specimens/progress";
import QuestionnaireSpecimen from "../../../components/specimens/questionnaire";
import RadioGroupSpecimen from "../../../components/specimens/radio-group";
import ResizableSpecimen from "../../../components/specimens/resizable";
import ScrollAreaSpecimen from "../../../components/specimens/scroll-area";
import SelectSpecimen from "../../../components/specimens/select";
import SeparatorSpecimen from "../../../components/specimens/separator";
import SheetSpecimen from "../../../components/specimens/sheet";
import SidebarSpecimen from "../../../components/specimens/sidebar";
import SkeletonSpecimen from "../../../components/specimens/skeleton";
import SliderSpecimen from "../../../components/specimens/slider";
import SonnerSpecimen from "../../../components/specimens/sonner";
import SpinnerSpecimen from "../../../components/specimens/spinner";
import SwitchSpecimen from "../../../components/specimens/switch";
import TableSpecimen from "../../../components/specimens/table";
import TabsSpecimen from "../../../components/specimens/tabs";
import TextareaSpecimen from "../../../components/specimens/textarea";
import ToggleGroupSpecimen from "../../../components/specimens/toggle-group";
import ToggleSpecimen from "../../../components/specimens/toggle";
import TooltipSpecimen from "../../../components/specimens/tooltip";
import TraceSpecimen from "../../../components/specimens/trace";
import TypographySpecimen from "../../../components/specimens/typography";
import { catalog, componentHref, type ComponentSlug } from "../../../lib/catalog";

const specimens = {
  button: ButtonSpecimen,
  input: InputSpecimen,
  checkbox: CheckboxSpecimen,
  switch: SwitchSpecimen,
  select: SelectSpecimen,
  tabs: TabsSpecimen,
  dialog: DialogSpecimen,
  "dropdown-menu": DropdownMenuSpecimen,
  tooltip: TooltipSpecimen,
  table: TableSpecimen,
  badge: BadgeSpecimen,
  card: CardSpecimen,
  textarea: TextareaSpecimen,
  "radio-group": RadioGroupSpecimen,
  popover: PopoverSpecimen,
  sheet: SheetSpecimen,
  "alert-dialog": AlertDialogSpecimen,
  accordion: AccordionSpecimen,
  combobox: ComboboxSpecimen,
  sonner: SonnerSpecimen,
  "aspect-ratio": AspectRatioSpecimen,
  breadcrumb: BreadcrumbSpecimen,
  attachment: AttachmentSpecimen,
  avatar: AvatarSpecimen,
  alert: AlertSpecimen,
  bubble: BubbleSpecimen,
  "button-group": ButtonGroupSpecimen,
  calendar: CalendarSpecimen,
  carousel: CarouselSpecimen,
  chart: ChartSpecimen,
  "code-block": CodeBlockSpecimen,
  collapsible: CollapsibleSpecimen,
  command: CommandSpecimen,
  "context-menu": ContextMenuSpecimen,
  "data-table": DataTableSpecimen,
  "date-picker": DatePickerSpecimen,
  direction: DirectionSpecimen,
  drawer: DrawerSpecimen,
  empty: EmptySpecimen,
  field: FieldSpecimen,
  "hover-card": HoverCardSpecimen,
  "input-group": InputGroupSpecimen,
  "input-otp": InputOtpSpecimen,
  item: ItemSpecimen,
  kbd: KbdSpecimen,
  label: LabelSpecimen,
  marker: MarkerSpecimen,
  menubar: MenubarSpecimen,
  message: MessageSpecimen,
  "message-scroller": MessageScrollerSpecimen,
  "native-select": NativeSelectSpecimen,
  "navigation-menu": NavigationMenuSpecimen,
  pagination: PaginationSpecimen,
  progress: ProgressSpecimen,
  questionnaire: QuestionnaireSpecimen,
  resizable: ResizableSpecimen,
  "scroll-area": ScrollAreaSpecimen,
  separator: SeparatorSpecimen,
  sidebar: SidebarSpecimen,
  skeleton: SkeletonSpecimen,
  slider: SliderSpecimen,
  spinner: SpinnerSpecimen,
  toggle: ToggleSpecimen,
  "toggle-group": ToggleGroupSpecimen,
  trace: TraceSpecimen,
  typography: TypographySpecimen,
} satisfies Record<ComponentSlug, ComponentType>;

const guidanceTopics = [
  ["usage", "Usage"],
  ["keyboard", "Keyboard"],
  ["motion", "Reduced motion"],
  ["rtl", "Right-to-left layout"],
] as const;

type ComponentPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return catalog.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ComponentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = catalog.find((component) => component.slug === slug);

  if (!entry) notFound();

  return { title: entry.name, description: entry.summary };
}

export default async function ComponentPage({ params }: ComponentPageProps) {
  const { slug } = await params;
  const index = catalog.findIndex((component) => component.slug === slug);
  const entry = catalog[index];

  if (!entry) notFound();

  const Specimen = specimens[entry.slug];
  const previous = catalog[index - 1];
  const next = catalog[index + 1];

  return (
    <article className="mx-auto w-full min-w-0 max-w-5xl px-[16px] py-10 sm:px-8 sm:py-16">
      <header className="pb-8 sm:pb-12">
        <Link
          className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href="/components"
        >
          <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          All components
        </Link>
        <h1 className="mt-5 font-display text-4xl tracking-tight wrap-anywhere sm:text-6xl">
          {entry.name}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          <bdi>{entry.summary}</bdi>
        </p>
      </header>

      <section
        aria-labelledby="live-preview"
        className="min-w-0 rounded-xl border border-border bg-card text-card-foreground"
      >
        <h2 className="border-b border-border px-4 py-3 text-sm font-semibold sm:px-6" id="live-preview">
          Live preview
        </h2>
        <div className="min-w-0 p-4 px-[16px] wrap-anywhere sm:p-8">
          <Specimen />
        </div>
      </section>

      <dl className="mt-8 grid gap-x-10 gap-y-5 sm:mt-10 sm:grid-cols-2">
        {guidanceTopics.map(([key, label]) => (
          <div className="border-t border-border pt-3" key={key}>
            <dt className="font-semibold">{label}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
              <bdi>{entry.guidance[key]}</bdi>
            </dd>
          </div>
        ))}
      </dl>

      <nav
        aria-label="Adjacent components"
        className="mt-10 grid grid-cols-2 gap-3 border-t border-border pt-4 sm:mt-14"
      >
        {previous && (
          <Link
            className="col-start-1 row-start-1 rounded-md px-3 py-2 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href={componentHref(previous.slug)}
            rel="prev"
          >
            <span className="block text-xs text-muted-foreground">Previous</span>
            <span className="font-medium wrap-anywhere">{previous.name}</span>
          </Link>
        )}
        {next && (
          <Link
            className="col-start-2 row-start-1 rounded-md px-3 py-2 text-end hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href={componentHref(next.slug)}
            rel="next"
          >
            <span className="block text-xs text-muted-foreground">Next</span>
            <span className="font-medium wrap-anywhere">{next.name}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
