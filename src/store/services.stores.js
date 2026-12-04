import { FLIGHT_ORDERS, AIRLINES } from "@/data/travel.mock"
import { HOTEL_ORDERS, HOTEL_SUPPLIERS } from "@/data/hotels.mock"
import { SHOP_ORDERS, MERCHANTS } from "@/data/shopping.mock"
import { createServiceStore } from "./createServiceStore"

export const useTravelStore = createServiceStore(FLIGHT_ORDERS, AIRLINES)
export const useHotelsStore = createServiceStore(HOTEL_ORDERS, HOTEL_SUPPLIERS)
export const useShoppingStore = createServiceStore(SHOP_ORDERS, MERCHANTS)
