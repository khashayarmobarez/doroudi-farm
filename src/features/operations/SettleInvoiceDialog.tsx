"use client";

import { useState } from "react";
import { CheckCircle2Icon } from "lucide-react";
import { toast } from "sonner";
import { JalaliDatePicker } from "@/components/shared/JalaliDatePicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useSettleSale } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import { isOverdue, validateSettlement } from "@/lib/domain/ledger";
import type { FarmEvent } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";

interface SettleInvoiceDialogProps {
  saleEvent: FarmEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function SettleInvoiceBody({
  saleEvent,
  onClose,
}: {
  saleEvent: FarmEvent;
  onClose: () => void;
}) {
  const todayIso = useTehranToday();
  const [settleDay, setSettleDay] = useState(todayIso);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const settleMutation = useSettleSale();

  const totalAmount = saleEvent.qty * (saleEvent.price ?? 0);
  const overdue = isOverdue(saleEvent, todayIso);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const validation = validateSettlement(
      saleEvent,
      settleDay,
      todayIso || undefined
    );
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    try {
      await settleMutation.mutateAsync({
        eventId: saleEvent.id,
        settleDay,
      });
      toast.success("فاکتور با موفقیت تسویه شد.");
      onClose();
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "خطا در ثبت تسویه فاکتور";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <DialogHeader className="text-start">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle>تسویه فاکتور اعتباری</DialogTitle>
          {overdue && (
            <Badge className="border-stage-overdue/30 bg-stage-overdue-bg text-stage-overdue">
              سررسید گذشته
            </Badge>
          )}
        </div>
        <DialogDescription>
          تاریخ وصول و تسویه نهایی این فاکتور را ثبت کنید.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">مشتری:</span>
          <span className="font-semibold text-foreground">
            {saleEvent.customer ?? "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">رقم و تعداد:</span>
          <span className="font-medium tabular-nums text-foreground">
            {saleEvent.model} ({formatPersianNumber(saleEvent.qty)} شاخه)
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">مبلغ کل:</span>
          <span className="font-bold tabular-nums text-foreground">
            {formatToman(totalAmount)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">تاریخ فروش / سررسید:</span>
          <span className="tabular-nums text-foreground">
            {isoToJalali(saleEvent.day)}
            {saleEvent.due_day ? ` ← ${isoToJalali(saleEvent.due_day)}` : ""}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2 text-start">
          <Label htmlFor="settle-day-input">تاریخ تسویه</Label>
          <JalaliDatePicker
            id="settle-day-input"
            value={settleDay}
            onChange={setSettleDay}
            minIso={saleEvent.day}
            disableFuture
          />
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="rounded-lg border border-stage-overdue/30 bg-stage-overdue-bg px-3 py-2 text-start text-xs font-medium text-stage-overdue"
          >
            {errorMsg}
          </p>
        )}

        <DialogFooter className="gap-2 sm:justify-start">
          <Button
            type="submit"
            disabled={settleMutation.isPending}
            className="min-h-[44px] flex-1 gap-1.5"
          >
            <CheckCircle2Icon className="size-4" />
            <span>
              {settleMutation.isPending ? "در حال ثبت..." : "تایید تسویه"}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-[44px]"
          >
            انصراف
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function SettleInvoiceDialog({
  saleEvent,
  open,
  onOpenChange,
}: SettleInvoiceDialogProps) {
  if (!saleEvent) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <SettleInvoiceBody
            key={saleEvent.id}
            saleEvent={saleEvent}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
