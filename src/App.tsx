import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Index from "./pages/Index";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";
import Goals from "./pages/Goals";
import Banks from "./pages/Banks";
import CreditCards from "./pages/CreditCards";
import CreditCardDetail from "./pages/CreditCardDetail";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Layout from "./Layout";
import Auth from "./pages/Auth";
import FutureIncomes from "./pages/FutureIncomes";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner position="top-center" richColors />
      <BrowserRouter>
        <Routes>
          {/* ROTAS QUE USAM SIDEBAR */}
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/future-incomes" element={<FutureIncomes />} />
            <Route path="/banks" element={<Banks />} />
            <Route path="/credit-cards" element={<CreditCards />} />
            <Route path="/credit-cards/:id" element={<CreditCardDetail />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          {/* 404*/}
          <Route path="*" element={<NotFound />} />
          <Route path="/login" element={<Auth />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
