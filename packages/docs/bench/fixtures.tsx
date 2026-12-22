import { computed, signal } from "@preact/signals";
import {
  TimePicker, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
  Field, FieldGroup, FieldLabel, FieldDescription, Input, Textarea, NativeSelect, NativeSelectOption, Label,
  Button, ButtonGroup, Badge, Spinner, Kbd, KbdGroup,
  Card, CardHeader, CardTitle, CardContent, Empty, EmptyHeader, EmptyTitle, EmptyDescription, Separator, AspectRatio, Skeleton,
  Avatar, AvatarFallback, AvatarImage, CopyButton, Progress, RangeSlider, Slider, RadioGroup, RadioGroupItem, ToggleGroup, ToggleGroupItem, Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertTitle, AlertDescription,
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel,
  Checkbox, Collapsible, CollapsibleTrigger, CollapsibleContent, Toggle, Switch, Tabs, TabsList, TabsTrigger, TabsContent } from "@0xjimmy/preact-ui-components";

export const titles = ["Account", "Billing", "Security"];
export function controlledTabs(mode: string, initial = "Account") {
  const selection = signal(initial);
  const requested = signal("");
  const value = mode === "plain" ? initial : mode === "readonly" ? computed(() => selection.value) : selection;
  return <>
    <Tabs value={value} orientation="vertical" onValueChange={next => { requested.value = next; }}>
      <TabsList activateOnFocus>{titles.map(title =>
        <TabsTrigger key={title} disabled={title === "Billing"} value={title}>{title}</TabsTrigger>
      )}</TabsList>
      {titles.map(title => <TabsContent key={title} value={title}>{title} settings</TabsContent>)}
    </Tabs>
    <output>{requested}</output>
    <button onClick={() => { selection.value = selection.peek() === "Account" ? "Security" : "Account"; }}>Change externally</button>
  </>;
}

export const fixtures = {
    "time-picker": () => <TimePicker aria-label="Time" value={signal("10:30")} />,
    carousel: () => <Carousel loop aria-label="Slides" class="mx-auto w-48">
      <CarouselContent>{[1,2,3,4,5].map(n => <CarouselItem key={n} class="grid h-24 place-items-center rounded-lg bg-muted">{n}</CarouselItem>)}</CarouselContent>
      <CarouselPrevious /><CarouselNext />
    </Carousel>,
    field: () => {
      const locked = signal(false);
      return <form>
        <FieldGroup>
          <Field><Label class="flex-col items-start">Name<Input name="name" defaultValue="Ada" disabled={locked} /></Label></Field>
          <Field><FieldLabel>Notes<Textarea name="notes" disabled={locked} /></FieldLabel></Field>
          <Field>
            <FieldLabel>Plan
              <NativeSelect name="plan" disabled={locked}>
                <NativeSelectOption value="basic">Basic</NativeSelectOption>
                <NativeSelectOption value="pro">Pro</NativeSelectOption>
              </NativeSelect>
            </FieldLabel>
            <FieldDescription>Choose your plan.</FieldDescription>
          </Field>
          <Button type="button" variant="outline" onClick={() => { locked.value = !locked.peek(); }}>Toggle editing</Button>
        </FieldGroup>
      </form>;
    },
    "button-group": () => {
      const saving = signal(false);
      return <>
        <ButtonGroup aria-label="Document">
          <Button type="button" aria-pressed={saving} onClick={() => { saving.value = !saving.peek(); }}>Save</Button>
          <Button type="button" variant="outline" disabled={saving}>Cancel</Button>
        </ButtonGroup>
        <Badge variant="secondary">{computed(() => saving.value ? "Saving" : "Ready")}</Badge>
        <Spinner hidden={computed(() => !saving.value)} />
        <KbdGroup><Kbd>Ctrl</Kbd><Kbd>S</Kbd></KbdGroup>
      </>;
    },
    card: () => {
      const message = signal("No files");
      return <Card>
        <CardHeader><CardTitle>Files</CardTitle></CardHeader>
        <Separator decorative={false} />
        <CardContent>
          <AspectRatio ratio={4}><Skeleton class="h-full" /></AspectRatio>
          <Empty><EmptyHeader>
            <EmptyTitle as="h2">{message}</EmptyTitle>
            <EmptyDescription>Check this folder for updates.</EmptyDescription>
          </EmptyHeader></Empty>
          <button type="button" onClick={() => { message.value = message.peek() === "No files" ? "Still empty" : "No files"; }}>Refresh</button>
        </CardContent>
      </Card>;
    },
    avatar: () => {
      const image = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' fill='%230f766e'/%3E%3C/svg%3E";
      const src = signal(image);
      return <>
        <Avatar><AvatarImage src={src} alt="Alex" /><AvatarFallback>AL</AvatarFallback></Avatar>
        <button type="button" onClick={() => { src.value = src.peek() === image ? "data:image/png,invalid" : image; }}>Change image</button>
      </>;
    },
    "copy-button": () => <CopyButton value={() => "Sample"} label="Copy example" />,
    progress: () => {
      const value = signal(25);
      return <>
        <Progress value={value} aria-label="Upload" />
        <button type="button" onClick={() => { value.value = value.peek() === 25 ? 75 : 25; }}>Change progress</button>
      </>;
    },
    slider: () => <Slider defaultValue={25} aria-label="Volume" />,
    "radio-group": () => <RadioGroup defaultValue="Account" aria-label="Settings">
      {titles.map(title => <Label key={title}><RadioGroupItem data-case={title} value={title} disabled={title === "Security"} />{title}</Label>)}
    </RadioGroup>,
    "toggle-group": () => <ToggleGroup defaultValue="Account" aria-label="Settings">
      {titles.map(title => <ToggleGroupItem key={title} data-case={title} value={title} disabled={title === "Security"}>{title}</ToggleGroupItem>)}
    </ToggleGroup>,
    accordion: () => <Accordion>{titles.map((title, i) =>
      <AccordionItem data-case={title} key={title} value={title} disabled={i === 2}>
        <AccordionTrigger>{title}</AccordionTrigger>
        <AccordionContent>{title} settings</AccordionContent>
      </AccordionItem>)}</Accordion>,
    alert: () => {
      const text = signal("Ready");
      return <Alert><AlertTitle>Status</AlertTitle><AlertDescription>{text}</AlertDescription>
      <button type="button" onClick={() => { text.value = text.peek() === "Ready" ? "Saved" : "Ready"; }}>Update message</button>
    </Alert>;
    },
    checkbox: () => <Label><Checkbox /> Accept terms</Label>,
    toggle: () => <Toggle>Bold</Toggle>,
    collapsible: () => <Collapsible><CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent>Additional settings</CollapsibleContent></Collapsible>,
    switch: () => <Switch checked={signal(false)} aria-label="Notifications" />,
    tabs: () => <Tabs defaultValue={titles[0]!}>
      <TabsList>{titles.map(title => <TabsTrigger data-case={title} key={title} value={title}>{title}</TabsTrigger>)}</TabsList>
      {titles.map(title => <TabsContent data-case={title} key={title} value={title}>{title} settings</TabsContent>)}
    </Tabs>,
    "alert-dialog": () => <AlertDialog><AlertDialogTrigger>Delete draft</AlertDialogTrigger>
      <AlertDialogContent><AlertDialogTitle>Delete draft?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent></AlertDialog>,
};
export type Name = keyof typeof fixtures;
export const hints: Record<Name, string> = {
  "time-picker": "Type a time or open the clock. Scroll minutes, change AM or PM, then press Escape.",
  carousel: "Press Next four times quickly. Check continuous movement and reverse across the loop.",
  field: "Toggle editing. Only the disabled attributes of the three controls should change.",
  "button-group": "Save changes the pressed state, Cancel availability, spinner and badge.",
  card: "Refresh the folder. Only the empty heading should change.",
  avatar: "Change the image twice. The fallback should appear only when the image fails.",
  "copy-button": "Copy the sample. Check the icon, label and live status, then wait for reset.",
  progress: "Change progress. Watch the fill and the accessible value.",
  slider: "Press ArrowRight. Only the native range value should change.",
  "radio-group": "Select Billing. Watch the two checked properties. Security is disabled.",
  "toggle-group": "Select Billing. Only Account and Billing should change pressed state.",
  accordion: "Open Account, then Billing. The browser should update only the two details elements. Security is disabled.",
  alert: "Update the signal. Only the message text should change. The button belongs to the test fixture.",
  checkbox: "Click the label or press Space. The input should toggle with the native checked property.",
  toggle: "Click Bold. Check aria-pressed and data-state together.",
  collapsible: "Open Details. Check the native open attribute and the trigger.",
  switch: "Toggle Notifications. Watch the checked property separately from aria-checked.",
  tabs: "Select Billing. Look for Security renders even though its state stays the same.",
  "alert-dialog": "Open the dialog, then cancel or press Escape. Check expanded, open and focus restoration.",
};

// Keep external writes and callback requests observable independently.
export function controlledFixture(name: Name, mode: string) {
  if (name === "card") return <CardHeader>
    <CardTitle as="h2" id="project-title">Project</CardTitle>
  </CardHeader>;
  if (name === "copy-button") return <CopyButton value="Sample" aria-label="Copy value"
    onClick={event => { if (mode === "cancel") event.preventDefault(); }} />;
  if (name === "progress") {
    const amount = signal<number | null>(mode === "empty" ? null : 20);
    return <>
      <Progress value={mode === "plain" ? 20 : amount} max={mode === "plain" ? 80 : 40} indicatorClassName="meter-fill" />
      <button type="button" onClick={() => { amount.value = 30; }}>Advance</button>
    </>;
  }
  if (name === "collapsible" && (mode === "locked" || mode === "unlocked")) {
    const requests = signal("");
    return <>
      <Collapsible disabled={mode === "locked"} defaultOpen onOpenChange={next => { requests.value += String(next); }}>
        <CollapsibleTrigger><span>Outer</span></CollapsibleTrigger>
        <CollapsibleContent>
          <Collapsible><CollapsibleTrigger>Inner</CollapsibleTrigger><CollapsibleContent>Nested</CollapsibleContent></Collapsible>
        </CollapsibleContent>
      </Collapsible>
      <output>{requests}</output>
    </>;
  }
  if (mode === "range") return <RangeSlider defaultValue={[20, 80]} />;
  if (mode === "multiple") return <ToggleGroup type="multiple" defaultValue={["Account"]}>
    {titles.map(title => <ToggleGroupItem data-case={title} value={title}>{title}</ToggleGroupItem>)}
  </ToggleGroup>;
  if (name === "slider" || name === "radio-group" || name === "toggle-group") {
    const volume = signal(25);
    const choice = signal("Account");
    const selected = mode === "native" ? undefined : mode === "plain" ? "Account"
      : mode === "readonly" ? computed(() => choice.value) : choice;
    const level = mode === "native" ? undefined : mode === "plain" ? 25
      : mode === "readonly" ? computed(() => volume.value) : volume;
    const requests = signal("");
    const notify = (next: string | string[] | number) => { requests.value += String(next); };
    return <form>
      {name === "slider" && <Slider {...(level === undefined ? {defaultValue: 25} : {value: level})} onValueChange={notify} aria-label="Volume" />}
      {name === "radio-group" && <RadioGroup {...(selected === undefined ? {defaultValue: "Account"} : {value: selected})} onValueChange={notify}>
        {titles.map(title => <Label><RadioGroupItem value={title} />{title}</Label>)}
      </RadioGroup>}
      {name === "toggle-group" && <ToggleGroup {...(selected === undefined ? {defaultValue: "Account"} : {value: selected})} onValueChange={notify}>
        {titles.map(title => <ToggleGroupItem data-case={title} value={title}>{title}</ToggleGroupItem>)}
      </ToggleGroup>}
      <output>{requests}</output>
      <button id="external" type="button" onClick={() => {
        if (name === "slider") volume.value = 45;
        else choice.value = "Security";
      }}>Change externally</button>
    </form>;
  }
  if (mode === "native") return <form>
    {name === "checkbox" ? <Checkbox defaultChecked aria-label="Terms" /> : <Switch defaultChecked aria-label="Notifications" />}
  </form>;
  const state = signal(false);
  const requests = signal("");
  const notify = (next: boolean) => { requests.value += String(next); };
  const value = mode === "plain" ? false : mode === "readonly" ? computed(() => state.value) : state;
  return <>
    {name === "checkbox" && <Checkbox checked={value} onCheckedChange={notify} aria-label="Terms" />}
    {name === "switch" && <Switch checked={value} onCheckedChange={notify} aria-label="Notifications" />}
    {name === "toggle" && <Toggle pressed={value} onPressedChange={notify}>Bold</Toggle>}
    {name === "collapsible" && <Collapsible open={value} onOpenChange={notify}>
      <CollapsibleTrigger>Details</CollapsibleTrigger><CollapsibleContent>Settings</CollapsibleContent>
    </Collapsible>}
    {name === "alert-dialog" && <AlertDialog open={mode === "plain" ? false : state} onOpenChange={notify}>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogContent><AlertDialogTitle>Delete?</AlertDialogTitle>
        <AlertDialogDescription>Confirm deletion</AlertDialogDescription><AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>}
    <output>{requests}</output>
    <button id="external" onClick={() => { state.value = !state.peek(); }}>Change externally</button>
  </>;
}
