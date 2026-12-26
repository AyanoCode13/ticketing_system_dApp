export function formatEth(wei: string): string {
  try {
    const value = BigInt(wei);
    const base = BigInt("1000000000000000000");
    const whole = value / base;
    const fraction = value % base;
    const zero = BigInt(0);

    if (fraction === zero) {
      return `${whole.toString()} ETH`;
    }

    const fractionText = fraction.toString().padStart(18, "0").replace(/0+$/, "");
    return `${whole.toString()}.${fractionText} ETH`;
  } catch {
    return `${wei} wei`;
  }
}

export function remainingSeatsLabel(remaining: string, maxTickets: string): string {
  return `${remaining} of ${maxTickets} seats left`;
}
