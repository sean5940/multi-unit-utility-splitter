import { createElement } from "react";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

// 색은 DESIGN.md 라이트 토큰(canvas·raised·ink·action)에서 고른다
const CANVAS = "#E3E6E8";
const RAISED = "#FFFFFF";
const INK = "#1B1F23";
const ACTION = "#F0BE00";

// 한글 글꼴 파일이 없어 글자 없이 계량기 숫자창 두 개(지난달·이번 달 눈금)만 그린다
const READINGS = ["0001000", "0001150"];

function digitCell(digit: string, key: number) {
  return createElement(
    "div",
    {
      key,
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 92,
        height: 128,
        marginLeft: key === 0 ? 0 : 8,
        borderRadius: 8,
        backgroundColor: INK,
        color: CANVAS,
        fontSize: 88,
        fontWeight: 600,
      },
    },
    digit,
  );
}

function meterWindow(reading: string, key: number) {
  return createElement(
    "div",
    {
      key,
      style: {
        display: "flex",
        marginTop: key === 0 ? 0 : 32,
        padding: 12,
        borderRadius: 12,
        backgroundColor: RAISED,
        borderBottom: `6px solid ${key === READINGS.length - 1 ? ACTION : RAISED}`,
      },
    },
    reading.split("").map(digitCell),
  );
}

export function GET(): ImageResponse {
  return new ImageResponse(
    createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          backgroundColor: CANVAS,
        },
      },
      READINGS.map(meterWindow),
    ),
    { width: 1200, height: 630 },
  );
}
