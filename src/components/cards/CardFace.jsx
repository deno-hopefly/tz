import { cn } from "@/utils/cn"

const BASE = "/assets/images/cards"

// Real card artwork from the app. Physical gold/silver use the metal designs.
const ART = {
  Red: { Virtual: "tizo_red_virtual_card1.png", Physical: "tizo_red_virtual_card1.png" },
  Gold: { Virtual: "tizo_gold_virtual_card1.png", Physical: "tizo_gold_card1.png" },
  "Dark gold": { Virtual: "tizo_darkgold_virtual_card1.png", Physical: "tizo_darkgold_virtual_card1.png" },
  Silver: { Virtual: "tizo_silver_card1.png", Physical: "tizo_silver_card1.png" },
}

export const cardArt = (card) => `${BASE}/${(ART[card.design] || ART.Red)[card.type] || ART.Red.Virtual}`

/**
 * The card as the user sees it in the app (512×300 artwork).
 * The balance on the artwork is masked (like the app) - show numbers next to it, not on it.
 * size: sm (table thumb) | md (full width)
 */
export default function CardFace({ card, size = "md", className }) {
  const dim =
    card.status === "Terminated" ? "grayscale opacity-60" : card.status === "Frozen" || card.status === "Locked" ? "saturate-50" : ""
  return (
    <img
      src={cardArt(card)}
      alt={`${card.design} ${card.type.toLowerCase()} card`}
      loading="lazy"
      draggable={false}
      className={cn(
        "block aspect-[512/300] shrink-0 select-none object-cover",
        size === "sm" ? "w-14 rounded-[4px] shadow-sm" : "w-full rounded-card shadow-float",
        dim,
        className,
      )}
    />
  )
}
