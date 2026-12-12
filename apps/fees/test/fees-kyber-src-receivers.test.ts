// spec/fees/conversion.md, "Each evaluation records one outcome from the pinned order of checks"
import { describe, expect, it } from "vitest";
import { swapMatches } from "../src/kyber/route.vibe";
import type { SwapDescription } from "../src/kyber/swap.ts";

const citation =
  'spec/fees/conversion.md, "Each evaluation records one outcome from the pinned order of checks"';

const request = {
  settings: { network: { chainId: 8453 } },
  tokenIn: "0x1111111111111111111111111111111111111111",
  tokenOut: "0x2222222222222222222222222222222222222222",
  amountIn: 1_000n,
  minAmountOut: 900n,
  recipient: "0x3333333333333333333333333333333333333333",
};

function description(overrides: Partial<SwapDescription>): SwapDescription {
  return {
    srcToken: request.tokenIn,
    dstToken: request.tokenOut,
    srcReceivers: 0,
    srcAmounts: 0,
    feeReceivers: 0,
    feeAmounts: 0,
    dstReceiver: request.recipient,
    amount: request.amountIn,
    minReturnAmount: request.minAmountOut,
    flags: 0n,
    permit: "0x",
    ...overrides,
  };
}

describe("kyber swapMatches src receivers", () => {
  it(`refuses a swap that skims to a src receiver (${citation})`, () => {
    expect(swapMatches(request as never, description({ srcReceivers: 1, srcAmounts: 1 }))).toBe(false);
  });

  it(`refuses a swap with src amounts but no src receivers (${citation})`, () => {
    expect(swapMatches(request as never, description({ srcAmounts: 1 }))).toBe(false);
  });

  it(`still matches a swap with no src or fee receivers (${citation})`, () => {
    expect(swapMatches(request as never, description({}))).toBe(true);
  });
});
