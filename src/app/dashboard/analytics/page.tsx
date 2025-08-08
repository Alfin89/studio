
'use client';

import { useEffect, useState, useActionState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DollarSign, Link, Package, Users, PlusCircle } from 'lucide-react';
import { getProducts } from '@/lib/db';
import type { Product } from '@/lib/types';
import {
  ChartTooltipContent,
  ChartContainer,
  ChartConfig,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { handleTrackConversion } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { onAuthStateChanged } from '@/lib/auth-client';


const chartConfig = {
  clicks: {
    label: 'Clicks',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const conversionInitialState = {
  success: false,
  message: '',
};

function TrackConversionButton({ productId }: { productId: string }) {
  const { toast } = useToast();
  const [state, formAction, isPending] = useActionState(handleTrackConversion, conversionInitialState);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast({
          title: "Success",
          description: state.message,
        });
      } else {
        toast({
          variant: 'destructive',
          title: "Error",
          description: state.message,
        });
      }
    }
  }, [state, toast]);

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <Button
        size="sm"
        variant="outline"
        type="submit"
        disabled={isPending}
        className="h-8 w-8 p-0"
      >
        <span className="sr-only">Track Conversion</span>
        <PlusCircle className="h-4 w-4" />
      </Button>
    </form>
  )
}

export default function AnalyticsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
        if (user) {
            setUserId(user.uid);
        } else {
            setUserId(null);
            setProducts([]);
            setLoading(false);
        }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!userId) {
          setLoading(false);
          return;
      };
      setLoading(true);
      try {
        const fetchedProducts = await getProducts(userId);
        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [userId]);

  const totalProducts = products.length;
  const totalClicks = products.reduce((sum, p) => sum + p.clicks, 0);
  const totalConversions = products.reduce((sum, p) => sum + p.conversions, 0);
  const overallConversionRate =
    totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card><CardHeader><Skeleton className="h-4 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-4 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-4 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-4 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
        </div>
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
          <Card className="lg:col-span-4"><CardContent className="pt-6"><Skeleton className="h-[300px] w-full" /></CardContent></Card>
          <Card className="lg:col-span-3"><CardContent className="pt-6"><Skeleton className="h-[300px] w-full" /></CardContent></Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Products
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              Number of active products
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <Link className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalClicks.toString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all product links
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              +{totalConversions.toString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Successful affiliate sales
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Overall Conversion Rate
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overallConversionRate.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Clicks that led to a sale
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Product Clicks</CardTitle>
            <CardDescription>
              A comparison of clicks for each product.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <ResponsiveContainer>
                <BarChart
                  accessibilityLayer
                  data={products}
                  layout={isMobile ? 'horizontal' : 'vertical'}
                  margin={isMobile ? { top: 10, right: 10, bottom: 10, left: 10 } : { top: 10, right: 10, bottom: 10, left: 100 }}
                >
                  {isMobile ? (
                    <>
                      <XAxis dataKey="name" type="category" tick={false} axisLine={false} />
                      <YAxis dataKey="clicks" type="number" allowDecimals={false} />
                      <CartesianGrid vertical={false} />
                    </>
                  ) : (
                    <>
                      <YAxis
                        dataKey="name"
                        type="category"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        className="text-xs"
                        width={100}
                        interval={0}
                      />
                      <XAxis dataKey="clicks" type="number" hide />
                       <CartesianGrid horizontal={false} />
                    </>
                  )}
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Legend />
                  <Bar
                    dataKey="clicks"
                    fill="var(--color-clicks)"
                    radius={isMobile ? [2, 2, 0, 0] : [0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Product Performance</CardTitle>
            <CardDescription>
              Detailed breakdown of product metrics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="text-right">Conv.</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-center">Track</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products
                    .sort((a, b) => b.clicks - a.clicks)
                    .map((product) => {
                      const conversionRate =
                        product.clicks > 0
                          ? (product.conversions / product.clicks) * 100
                          : 0;
                      return (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">
                            {product.name}
                          </TableCell>
                          <TableCell className="text-right">
                            {product.clicks.toString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {product.conversions.toString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {conversionRate.toFixed(2)}%
                          </TableCell>
                          <TableCell className="text-center">
                            <TrackConversionButton productId={product.id} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
