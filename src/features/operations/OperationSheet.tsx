"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/auth/AuthProvider";
import { JalaliDatePicker } from "@/components/shared/JalaliDatePicker";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateFarmEvent,
  useCultivars,
  useFarmEvents,
} from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import { getAllowedOperations } from "@/lib/auth/permissions";
import {
  calculateCommission,
  getColdStorageBalance,
  getCommissionRate,
  getDistributionBalance,
  getGreenhouseSummary,
  getRemainingTransferBatchQty,
  validateNewEvent,
} from "@/lib/domain/ledger";
import type {
  ChequeStatus,
  CreateEventInput,
  CustomerType,
  EventKind,
  FarmEvent,
  PaymentType,
} from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
  parsePersianInt,
} from "@/lib/format/persian";
import { CultivarCombobox } from "./CultivarCombobox";
import { OPERATION_META } from "./operation-meta";

const formSchema = z.object({
  model: z.string().optional(),
  batch: z.string().optional(),
  qtyInput: z.string().min(1, "تعداد را وارد کنید."),
  day: z.string().min(1, "تاریخ عملیات را انتخاب کنید."),
  note: z.string().max(300, "توضیحات نباید بیش از ۳۰۰ کاراکتر باشد.").optional(),
  customer: z.string().optional(),
  customer_type: z.enum(["final", "broker"]).optional(),
  seller: z.string().optional(),
  priceInput: z.string().optional(),
  payment: z.enum(["cash", "credit"]).optional(),
  cheque: z.enum(["yes", "no"]).optional(),
  due_day: z.string().optional(),
});

type OperationFormValues = z.infer<typeof formSchema>;

interface OperationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialKind?: EventKind;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function OperationFormContent({
  kind,
  showBackButton,
  onBack,
  onSuccess,
}: {
  kind: EventKind;
  showBackButton: boolean;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const todayIso = useTehranToday();
  const { data: events = [] } = useFarmEvents();
  const { data: cultivars = [] } = useCultivars();
  const createMutation = useCreateFarmEvent();

  const meta = OPERATION_META[kind];

  const userName = user?.name;

  const defaultValues = useMemo<OperationFormValues>(
    () => ({
      model: "",
      batch: "",
      qtyInput: "",
      day: todayIso,
      note: "",
      customer: "",
      customer_type: "final",
      seller: userName ?? "",
      priceInput: "",
      payment: "cash",
      cheque: "no",
      due_day: todayIso,
    }),
    [todayIso, userName]
  );

  const form = useForm<OperationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [kind, defaultValues, form]);

  // Stock-filtered cultivars for transfer / dispatch / sale
  const availableStockOptions = useMemo(() => {
    if (kind === "transfer") {
      return getColdStorageBalance(events)
        .byModel.filter((row) => row.stock > 0)
        .map((row) => ({ model: row.model, stock: row.stock }));
    }
    if (kind === "dispatch") {
      return getGreenhouseSummary(events)
        .byModel.filter((row) => row.readyToDispatch > 0)
        .map((row) => ({ model: row.model, stock: row.readyToDispatch }));
    }
    if (kind === "sale") {
      return getDistributionBalance(events)
        .byModel.filter((row) => row.stock > 0)
        .map((row) => ({ model: row.model, stock: row.stock }));
    }
    return [];
  }, [events, kind]);

  // Batch options for plant / harvest
  const batchOptions = useMemo(() => {
    if (kind === "plant") {
      return events
        .filter((ev) => ev.kind === "transfer")
        .map((ev) => {
          const remaining = getRemainingTransferBatchQty(events, ev.id);
          return {
            event: ev,
            remaining,
          };
        })
        .filter((item) => item.remaining > 0);
    }
    if (kind === "harvest") {
      return events
        .filter((ev) => ev.kind === "plant")
        .map((ev) => ({
          event: ev,
          remaining: ev.qty,
        }));
    }
    return [];
  }, [events, kind]);

  // Customer & seller autocomplete suggestions from past sales
  const { pastCustomers, pastSellers } = useMemo(() => {
    const customers = new Set<string>();
    const sellers = new Set<string>();
    if (userName) {
      sellers.add(userName);
    }
    for (const ev of events) {
      if (ev.kind === "sale") {
        if (ev.customer?.trim()) {
          customers.add(ev.customer.trim());
        }
        if (ev.seller?.trim()) {
          sellers.add(ev.seller.trim());
        }
      }
    }
    return {
      pastCustomers: Array.from(customers),
      pastSellers: Array.from(sellers),
    };
  }, [events, userName]);

  const watchedBatch = useWatch({ control: form.control, name: "batch" });
  const watchedQty = useWatch({ control: form.control, name: "qtyInput" });
  const watchedPrice = useWatch({ control: form.control, name: "priceInput" });
  const watchedCustomerType =
    useWatch({ control: form.control, name: "customer_type" }) ?? "final";
  const watchedPayment =
    useWatch({ control: form.control, name: "payment" }) ?? "cash";
  const watchedDay = useWatch({ control: form.control, name: "day" }) ?? todayIso;
  const watchedCustomer =
    useWatch({ control: form.control, name: "customer" }) ?? "";

  const selectedBatchEvent: FarmEvent | undefined = useMemo(() => {
    if (!watchedBatch) {
      return undefined;
    }
    return batchOptions.find((b) => b.event.id === watchedBatch)?.event;
  }, [batchOptions, watchedBatch]);

  const parsedQty = parsePersianInt(watchedQty ?? "");
  const parsedPrice = parsePersianInt(watchedPrice ?? "");
  const safeQty = Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : 0;
  const safePrice =
    Number.isInteger(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
  const liveTotalAmount = safeQty * safePrice;
  const liveCommission = calculateCommission(
    safeQty,
    safePrice,
    watchedCustomerType
  );
  const liveCommissionRate = getCommissionRate(watchedCustomerType);

  const filteredCustomerSuggestions = useMemo(() => {
    if (kind !== "sale") {
      return [];
    }
    const q = watchedCustomer.trim().toLowerCase();
    return pastCustomers
      .filter((c) => !q || (c.toLowerCase().includes(q) && c !== watchedCustomer.trim()))
      .slice(0, 5);
  }, [kind, pastCustomers, watchedCustomer]);

  const onSubmit = async (values: OperationFormValues) => {
    const qty = parsePersianInt(values.qtyInput);
    const price = values.priceInput ? parsePersianInt(values.priceInput) : Number.NaN;

    const input: CreateEventInput = {
      kind,
      model: selectedBatchEvent ? selectedBatchEvent.model : values.model?.trim(),
      qty: Number.isInteger(qty) ? qty : 0,
      day: values.day,
      batch:
        kind === "plant" || kind === "harvest" ? (values.batch ?? null) : null,
      note: values.note?.trim() || null,
      ...(kind === "sale"
        ? {
            customer: values.customer?.trim() ?? "",
            customer_type: (values.customer_type ?? "final") as CustomerType,
            seller: values.seller?.trim() ?? "",
            payment: (values.payment ?? "cash") as PaymentType,
            price: Number.isInteger(price) ? price : 0,
            cheque:
              values.payment === "credit"
                ? ((values.cheque ?? "no") as ChequeStatus)
                : null,
            due_day:
              values.payment === "credit" ? (values.due_day ?? "") : null,
          }
        : {}),
    };

    const validation = validateNewEvent(input, events, todayIso || undefined);
    if (!validation.valid) {
      const fieldMap: Record<string, keyof OperationFormValues> = {
        qty: "qtyInput",
        price: "priceInput",
        model: "model",
        batch: "batch",
        day: "day",
        note: "note",
        customer: "customer",
        customer_type: "customer_type",
        seller: "seller",
        payment: "payment",
        cheque: "cheque",
        due_day: "due_day",
      };
      const targetField = validation.field
        ? fieldMap[validation.field]
        : undefined;
      if (targetField) {
        form.setError(targetField, { message: validation.error });
      } else {
        form.setError("root", { message: validation.error });
      }
      return;
    }

    try {
      await createMutation.mutateAsync(input);
      toast.success(`${meta.title} با موفقیت ثبت شد.`);
      form.reset(defaultValues);
      onSuccess();
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "خطا در ثبت عملیات جدید";
      form.setError("root", { message: msg });
      toast.error(msg);
    }
  };

  const { errors } = form.formState;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4 p-4 pt-2"
      noValidate
    >
      {showBackButton && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="w-fit gap-1.5 px-2 text-xs text-muted-foreground"
        >
          <ArrowRightIcon className="size-3.5" />
          <span>تغییر نوع عملیات</span>
        </Button>
      )}

      {/* Cultivar / Stock / Batch Smart Selectors */}
      {kind === "receive" && (
        <div className="space-y-2 text-start">
          <Label>رقم لیلیوم</Label>
          <Controller
            control={form.control}
            name="model"
            render={({ field }) => (
              <CultivarCombobox
                value={field.value ?? ""}
                onChange={field.onChange}
                cultivars={cultivars}
                ariaInvalid={Boolean(errors.model)}
              />
            )}
          />
          {errors.model?.message && (
            <p className="text-xs font-medium text-stage-overdue">
              {errors.model.message}
            </p>
          )}
        </div>
      )}

      {(kind === "transfer" || kind === "dispatch" || kind === "sale") && (
        <div className="space-y-2 text-start">
          <Label>انتخاب رقم (دارای موجودی)</Label>
          <Controller
            control={form.control}
            name="model"
            render={({ field }) => (
              <Select
                value={field.value || null}
                onValueChange={(val) => field.onChange(val ?? "")}
              >
                <SelectTrigger
                  className="min-h-[44px] w-full text-start"
                  aria-invalid={Boolean(errors.model)}
                >
                  <SelectValue>
                    {field.value
                      ? (() => {
                          const found = availableStockOptions.find(
                            (o) => o.model === field.value
                          );
                          return found
                            ? `${found.model} — موجودی: ${formatPersianNumber(found.stock)} ${meta.unit}`
                            : field.value;
                        })()
                      : "انتخاب رقم..."}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {availableStockOptions.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      موجودی قابل برداشت در این بخش وجود ندارد.
                    </div>
                  ) : (
                    availableStockOptions.map((opt) => (
                      <SelectItem
                        key={opt.model}
                        value={opt.model}
                        className="min-h-[40px]"
                      >
                        <div className="flex w-full items-center justify-between gap-3">
                          <span className="font-medium">{opt.model}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            موجودی: {formatPersianNumber(opt.stock)} {meta.unit}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          />
          {errors.model?.message && (
            <p className="text-xs font-medium text-stage-overdue">
              {errors.model.message}
            </p>
          )}
        </div>
      )}

      {(kind === "plant" || kind === "harvest") && (
        <div className="space-y-2 text-start">
          <Label>
            {kind === "plant" ? "انتخاب سری انتقال" : "انتخاب سری کاشت"}
          </Label>
          <Controller
            control={form.control}
            name="batch"
            render={({ field }) => (
              <Select
                value={field.value || null}
                onValueChange={(val) => {
                  const nextBatch = val ?? "";
                  field.onChange(nextBatch);
                  const found = batchOptions.find(
                    (b) => b.event.id === nextBatch
                  );
                  if (found) {
                    form.setValue("model", found.event.model);
                  }
                }}
              >
                <SelectTrigger
                  className="min-h-[44px] w-full text-start"
                  aria-invalid={Boolean(errors.batch)}
                >
                  <SelectValue>
                    {selectedBatchEvent
                      ? `${selectedBatchEvent.model} | #${selectedBatchEvent.seq ?? selectedBatchEvent.id} | ${isoToJalali(selectedBatchEvent.day)}`
                      : "انتخاب سری مرجع..."}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {batchOptions.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      سری فعالی یافت نشد.
                    </div>
                  ) : (
                    batchOptions.map(({ event, remaining }) => (
                      <SelectItem
                        key={event.id}
                        value={event.id}
                        className="min-h-[44px]"
                      >
                        <div className="flex flex-col text-start">
                          <span className="text-xs font-semibold">
                            {event.model} — سری #{event.seq ?? event.id}
                          </span>
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            تاریخ: {isoToJalali(event.day)} |{" "}
                            {kind === "plant"
                              ? `باقی‌مانده: ${formatPersianNumber(remaining)} پیاز`
                              : `کاشته‌شده: ${formatPersianNumber(event.qty)} پیاز`}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          />
          {errors.batch?.message && (
            <p className="text-xs font-medium text-stage-overdue">
              {errors.batch.message}
            </p>
          )}
        </div>
      )}

      {/* Quantity & Date */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 text-start">
          <Label htmlFor="op-qty">تعداد ({meta.unit})</Label>
          <Input
            id="op-qty"
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder="مثلاً ۲۵۰"
            aria-invalid={Boolean(errors.qtyInput)}
            className="min-h-[44px] text-start tabular-nums"
            {...form.register("qtyInput")}
          />
          {errors.qtyInput?.message && (
            <p className="text-xs font-medium text-stage-overdue">
              {errors.qtyInput.message}
            </p>
          )}
        </div>

        <div className="space-y-2 text-start">
          <Label htmlFor="op-day">تاریخ عملیات</Label>
          <Controller
            control={form.control}
            name="day"
            render={({ field }) => (
              <JalaliDatePicker
                id="op-day"
                value={field.value}
                onChange={field.onChange}
                disableFuture
                minIso={selectedBatchEvent?.day}
                ariaInvalid={Boolean(errors.day)}
              />
            )}
          />
          {errors.day?.message && (
            <p className="text-xs font-medium text-stage-overdue">
              {errors.day.message}
            </p>
          )}
        </div>
      </div>

      {/* Sale-specific fields */}
      {kind === "sale" && (
        <div className="space-y-4 rounded-xl border border-stage-sales/25 bg-stage-sales-bg/40 p-3.5">
          {/* Customer + autocomplete */}
          <div className="space-y-2 text-start">
            <Label htmlFor="op-customer">نام مشتری</Label>
            <Input
              id="op-customer"
              type="text"
              placeholder="نام مشتری یا گلفروشی..."
              aria-invalid={Boolean(errors.customer)}
              className="min-h-[44px] bg-background text-start"
              {...form.register("customer")}
            />
            {filteredCustomerSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {filteredCustomerSuggestions.map((cust) => (
                  <button
                    key={cust}
                    type="button"
                    onClick={() =>
                      form.setValue("customer", cust, { shouldValidate: true })
                    }
                    className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {cust}
                  </button>
                ))}
              </div>
            )}
            {errors.customer?.message && (
              <p className="text-xs font-medium text-stage-overdue">
                {errors.customer.message}
              </p>
            )}
          </div>

          {/* Customer type (15% final / 10% broker) */}
          <div className="space-y-2 text-start">
            <Label>نوع مشتری و نرخ پورسانت</Label>
            <Controller
              control={form.control}
              name="customer_type"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "final", label: "مشتری نهایی (۱۵٪)" },
                      { value: "broker", label: "واسطه (۱۰٪)" },
                    ] as const
                  ).map((opt) => {
                    const selected = field.value === opt.value;
                    return (
                      <Button
                        key={opt.value}
                        type="button"
                        variant={selected ? "default" : "outline"}
                        onClick={() => field.onChange(opt.value)}
                        className="min-h-[44px] gap-1.5 text-xs"
                      >
                        {selected && <CheckIcon className="size-3.5" />}
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          {/* Seller & Unit Price */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 text-start">
              <Label htmlFor="op-seller">فروشنده</Label>
              <Input
                id="op-seller"
                type="text"
                placeholder="نام فروشنده..."
                aria-invalid={Boolean(errors.seller)}
                className="min-h-[44px] bg-background text-start"
                {...form.register("seller")}
              />
              {pastSellers.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {pastSellers.slice(0, 4).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        form.setValue("seller", s, { shouldValidate: true })
                      }
                      className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {errors.seller?.message && (
                <p className="text-xs font-medium text-stage-overdue">
                  {errors.seller.message}
                </p>
              )}
            </div>

            <div className="space-y-2 text-start">
              <Label htmlFor="op-price">قیمت واحد (تومان)</Label>
              <Input
                id="op-price"
                type="text"
                inputMode="numeric"
                dir="ltr"
                placeholder="مثلاً ۶۵٬۰۰۰"
                aria-invalid={Boolean(errors.priceInput)}
                className="min-h-[44px] bg-background text-start tabular-nums"
                {...form.register("priceInput")}
              />
              {errors.priceInput?.message && (
                <p className="text-xs font-medium text-stage-overdue">
                  {errors.priceInput.message}
                </p>
              )}
            </div>
          </div>

          {/* Live Summary Box */}
          <div className="space-y-1.5 rounded-lg border border-border bg-background p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">مبلغ کل فاکتور:</span>
              <span className="text-sm font-bold tabular-nums text-foreground">
                {formatToman(liveTotalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground tabular-nums">
                پورسانت فروشنده ({formatPersianNumber(liveCommissionRate)}٪):
              </span>
              <span className="font-semibold tabular-nums text-stage-sales">
                {formatToman(liveCommission)}
              </span>
            </div>
          </div>

          {/* Payment Type */}
          <div className="space-y-2 text-start">
            <Label>نوع پرداخت</Label>
            <Controller
              control={form.control}
              name="payment"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "cash", label: "نقدی (تسویه فوری)" },
                      { value: "credit", label: "اعتباری (مدت‌دار)" },
                    ] as const
                  ).map((opt) => {
                    const selected = field.value === opt.value;
                    return (
                      <Button
                        key={opt.value}
                        type="button"
                        variant={selected ? "default" : "outline"}
                        onClick={() => field.onChange(opt.value)}
                        className="min-h-[44px] gap-1.5 text-xs"
                      >
                        {selected && <CheckIcon className="size-3.5" />}
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          {/* Conditional Credit Section */}
          {watchedPayment === "credit" && (
            <div className="grid gap-4 border-t border-border pt-3 sm:grid-cols-2">
              <div className="space-y-2 text-start">
                <Label>وضعیت دریافت چک</Label>
                <Controller
                  control={form.control}
                  name="cheque"
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { value: "yes", label: "دریافت شد" },
                          { value: "no", label: "دریافت نشد" },
                        ] as const
                      ).map((opt) => {
                        const selected = field.value === opt.value;
                        return (
                          <Button
                            key={opt.value}
                            type="button"
                            variant={selected ? "default" : "outline"}
                            onClick={() => field.onChange(opt.value)}
                            className="min-h-[44px] text-xs"
                          >
                            {opt.label}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                />
                {errors.cheque?.message && (
                  <p className="text-xs font-medium text-stage-overdue">
                    {errors.cheque.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 text-start">
                <Label htmlFor="op-due-day">تاریخ سررسید</Label>
                <Controller
                  control={form.control}
                  name="due_day"
                  render={({ field }) => (
                    <JalaliDatePicker
                      id="op-due-day"
                      value={field.value ?? watchedDay}
                      onChange={field.onChange}
                      minIso={watchedDay}
                      ariaInvalid={Boolean(errors.due_day)}
                    />
                  )}
                />
                {errors.due_day?.message && (
                  <p className="text-xs font-medium text-stage-overdue">
                    {errors.due_day.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Note */}
      <div className="space-y-2 text-start">
        <Label htmlFor="op-note">توضیحات (اختیاری)</Label>
        <Textarea
          id="op-note"
          rows={2}
          placeholder="یادداشت کوتاه درباره این عملیات..."
          aria-invalid={Boolean(errors.note)}
          className="text-start"
          {...form.register("note")}
        />
        {errors.note?.message && (
          <p className="text-xs font-medium text-stage-overdue">
            {errors.note.message}
          </p>
        )}
      </div>

      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-lg border border-stage-overdue/30 bg-stage-overdue-bg px-3 py-2 text-start text-xs font-medium text-stage-overdue"
        >
          {errors.root.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={createMutation.isPending}
        className="min-h-[48px] w-full text-sm font-bold"
      >
        {createMutation.isPending ? "در حال ثبت..." : `ثبت ${meta.title}`}
      </Button>
    </form>
  );
}

export function OperationSheet({
  open,
  onOpenChange,
  initialKind,
}: OperationSheetProps) {
  const { user } = useAuth();
  const isMobile = useIsMobileViewport();
  const [selectedKind, setSelectedKind] = useState<EventKind | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSelectedKind(null);
    }
    onOpenChange(nextOpen);
  };

  const allowedOperations = useMemo(
    () => getAllowedOperations(user?.role),
    [user?.role]
  );

  const activeKind = initialKind ?? selectedKind;
  const activeMeta = activeKind ? OPERATION_META[activeKind] : null;
  const title = activeMeta ? activeMeta.title : "ثبت عملیات جدید";
  const description = activeMeta
    ? activeMeta.description
    : "نوع عملیات مورد نظر خود را انتخاب کنید.";

  const body = activeKind ? (
    <OperationFormContent
      kind={activeKind}
      showBackButton={!initialKind}
      onBack={() => setSelectedKind(null)}
      onSuccess={() => handleOpenChange(false)}
    />
  ) : (
    <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2">
      {allowedOperations.length === 0 ? (
        <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
          نقش کاربری شما مجوز ثبت عملیات ندارد.
        </p>
      ) : (
        allowedOperations.map((kind) => {
          const meta = OPERATION_META[kind];
          return (
            <button
              key={kind}
              type="button"
              onClick={() => setSelectedKind(kind)}
              className="flex min-h-[68px] items-center gap-3 rounded-xl border border-border bg-card p-3 text-start transition-colors hover:border-primary/40 hover:bg-accent"
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${meta.badgeClass}`}
              >
                <meta.icon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {meta.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {meta.description}
                </p>
              </div>
            </button>
          );
        })
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
        <DrawerContent className="max-h-[92dvh]">
          <DrawerHeader className="text-start">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto pb-4">{body}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="left" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader className="border-b border-border text-start">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">{body}</div>
      </SheetContent>
    </Sheet>
  );
}
