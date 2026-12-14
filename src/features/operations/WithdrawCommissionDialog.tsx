"use client";

import { useState } from "react";
import { WalletIcon } from "lucide-react";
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
import { useWithdrawCommission } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import {
  calculateCommission,
  getCommissionRate,
  getSettledDay,
  validateCommissionWithdrawal,
} from "@/lib/domain/ledger";
import type { FarmEvent } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";

interface WithdrawCommissionDialogProps {
  saleEvent: FarmEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function WithdrawCommissionBody({
  saleEvent,
  onClose,
}: {
  saleEvent: FarmEvent;
  onClose: () => void;
}) {
  const todayIso = useTehranToday();
  const [withdrawDay, setWithdrawDay] = useState(todayIso);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const withdrawMutation = useWithdrawCommission();

  const settledDay = getSettledDay(saleEvent);
  const rate = getCommissionRate(saleEvent.customer_type);
  const commissionAmount = calculateCommission(
    saleEvent.qty,
    saleEvent.price ?? 0,
    saleEvent.customer_type
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const validation = validateCommissionWithdrawal(
      saleEvent,
      withdrawDay,
      todayIso || undefined
    );
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    try {
      await withdrawMutation.mutateAsync({
        eventId: saleEvent.id,
        withdrawDay,
      });
      toast.success("برداشت پورسانت با موفقیت ثبت شد.");
      onClose();
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "خطا در ثبت برداشت پورسانت";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <DialogHeader className="text-start">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle>ثبت برداشت پورسانت</DialogTitle>
          <Badge
            variant="outline"
            className="border-stage-sales/40 bg-stage-sales-bg text-stage-sales tabular-nums"
          >
            نرخ {formatPersianNumber(rate)}٪
          </Badge>
        </div>
        <DialogDescription>
          پرداخت و برداشت پورسانت فروشنده برای این فاکتور تسویه‌شده را ثبت کنید.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">فروشنده:</span>
          <span className="font-semibold text-foreground">
            {saleEvent.seller ?? "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">مشتری / رقم:</span>
          <span className="font-medium text-foreground">
            {saleEvent.customer ?? "—"} — {saleEvent.model}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">تاریخ تسویه فاکتور:</span>
          <span className="tabular-nums text-foreground">
            {settledDay ? isoToJalali(settledDay) : "تسویه نشده"}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-2">
          <span className="font-medium text-foreground">مبلغ پورسانت:</span>
          <span className="text-sm font-bold tabular-nums text-stage-sales">
            {formatToman(commissionAmount)}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2 text-start">
          <Label htmlFor="withdraw-day-input">تاریخ برداشت پورسانت</Label>
          <JalaliDatePicker
            id="withdraw-day-input"
            value={withdrawDay}
            onChange={setWithdrawDay}
            minIso={settledDay ?? saleEvent.day}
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
            disabled={withdrawMutation.isPending}
            className="min-h-[44px] flex-1 gap-1.5"
          >
            <WalletIcon className="size-4" />
            <span>
              {withdrawMutation.isPending ? "در حال ثبت..." : "تایید برداشت"}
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

export function WithdrawCommissionDialog({
  saleEvent,
  open,
  onOpenChange,
}: WithdrawCommissionDialogProps) {
  if (!saleEvent) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <WithdrawCommissionBody
            key={saleEvent.id}
            saleEvent={saleEvent}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
