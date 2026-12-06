import { describe, expect, it } from "vitest";
import { decideSwipe, decisionForKey, dragRotation } from "./swipe";

describe("decideSwipe", () => {
  it("короткое движение возвращает карточку на место", () => {
    expect(decideSwipe({ dx: 40, velocity: 0.1, width: 360 })).toBeNull();
  });

  it("вправо дальше порога — заявка, влево — пропуск", () => {
    expect(decideSwipe({ dx: 130, velocity: 0, width: 360 })).toBe("LIKE");
    expect(decideSwipe({ dx: -130, velocity: 0, width: 360 })).toBe("SKIP");
  });

  it("на узкой карточке порог не меньше 80 px", () => {
    expect(decideSwipe({ dx: 70, velocity: 0, width: 200 })).toBeNull();
  });

  it("быстрый флик засчитывается раньше порога", () => {
    expect(decideSwipe({ dx: 50, velocity: 1.2, width: 360 })).toBe("LIKE");
  });

  it("флик против направления сдвига не засчитывается", () => {
    expect(decideSwipe({ dx: 50, velocity: -1.2, width: 360 })).toBeNull();
  });

  it("дрожание пальца с высокой скоростью — не свайп", () => {
    expect(decideSwipe({ dx: 10, velocity: 2, width: 360 })).toBeNull();
  });
});

describe("dragRotation", () => {
  it("ограничивает наклон", () => {
    expect(dragRotation(1000, 300)).toBe(12);
    expect(dragRotation(-150, 300)).toBe(-6);
    expect(dragRotation(10, 0)).toBe(0);
  });
});

describe("decisionForKey", () => {
  it("стрелки повторяют жесты, остальные клавиши игнорируются", () => {
    expect(decisionForKey("ArrowRight")).toBe("LIKE");
    expect(decisionForKey("ArrowLeft")).toBe("SKIP");
    expect(decisionForKey("Enter")).toBeNull();
  });
});
