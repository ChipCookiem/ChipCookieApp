export function capitalize(str: string): string {
    if (str.length === 0) {
    return "";
  }
  const words = str.split(" ");
  return words.map(word => word.substring(0,1).toUpperCase() + word.substring(1)).join(" ");
}

//returns a string representing a number showing two decimal places
export function formatPrice(price: string | number | null): string {
    if (!price) return "";
    const formattedPrice = Number(price).toFixed(2);
    return `${formattedPrice}`;
  }