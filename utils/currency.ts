/**
 * Format number to Vietnamese currency format
 * @param amount - The amount to format
 * @returns Formatted string like "10.000 VNĐ"
 */
export function formatCurrency(amount: number): string {
    // Convert to integer (remove decimals) and format with thousand separators
    const intAmount = Math.round(amount);
    const formatted = intAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${formatted} VNĐ`;
}

/**
 * Format number to Vietnamese number format (without currency)
 * @param amount - The amount to format
 * @returns Formatted string like "10.000"
 */
export function formatNumber(amount: number): string {
    const intAmount = Math.round(amount);
    return intAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
