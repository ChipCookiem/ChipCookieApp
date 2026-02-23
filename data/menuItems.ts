export type MenuItem = {
  id: string;
  name: string;
  image: any; 
  price: number;
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Chocolate Chip",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "2",
    name: "Chocolate Chip S'more",
    image: require("../assets/images/smores.png"),
    price: 5,
  },
  {
    id: "3",
    name: "Cookies & Cream",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "4",
    name: "Cookies & Cream S'more",
    image: require("../assets/images/smores.png"),
    price: 5,
  },
  {
    id: "5",
    name: "Peanut Butter",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "6",
    name: "Oatmeal",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "7",
    name: "Biscoff",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "8",
    name: "Brookie",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "9",
    name: "Double Chocolate",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
  {
    id: "10",
    name: "Brownie",
    image: require("../assets/images/chocolatechip.png"),
    price: 5,
  },
];
