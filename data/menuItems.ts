export type MenuItem = {
  id: string;
  name: string;
  image: any; // local image
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Chocolate Chip",
    image: require("../assets/menu/chocolatechip.png"),
  },
  {
    id: "2",
    name: "Chocolate Chip S'more",
    image: require("../assets/menu/smore.png"),
  },
  {
    id: "3",
    name: "Cookies & Cream",
    image: require("../assets/menu/cookiescream.png"),
  },
  {
    id: "4",
    name: "Cookies & Cream S'more",
    image: require("../assets/menu/cookiessmore.png"),
  },
  {
    id: "5",
    name: "Peanut Butter",
    image: require("../assets/menu/pb.png"),
  },
  {
    id: "6",
    name: "Oatmeal",
    image: require("../assets/menu/oatmeal.png"),
  },
  {
    id: "7",
    name: "Biscoff",
    image: require("../assets/menu/biscoff.png"),
  },
  {
    id: "8",
    name: "Brookie",
    image: require("../assets/menu/brookie.png"),
  },
  {
    id: "9",
    name: "Double Chocolate",
    image: require("../assets/menu/double.png"),
  },
  {
    id: "10",
    name: "Brownie",
    image: require("../assets/menu/brownie.png"),
  },
];
