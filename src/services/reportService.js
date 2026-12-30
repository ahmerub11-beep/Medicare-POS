import api from "./api";
import customerService from "./customerService";
import productService from "./productService";
import purchaseService from "./purchaseService";
import salesService from "./salesService";

const reportService = {
  getSalesReport: () => salesService.getSales(),
  getStockReport: () => productService.getProducts(),
  getExpenseReport: () => api.get("/expenses"),
  getProfitLossReport: () => Promise.all([
    salesService.getSales(),
    api.get("/expenses"),
  ]),
  getCreditReport: () => customerService.getCustomers(),
  getPurchaseReport: () => purchaseService.getPurchases(),
};

export default reportService;
