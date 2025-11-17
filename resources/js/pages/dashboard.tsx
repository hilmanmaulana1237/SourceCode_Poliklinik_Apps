import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDashboardStats } from '@/hooks/useQueue';
import { 
  Users, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  Activity,
  BarChart3,
  Timer
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    const { stats, loading } = useDashboardStats(30000); // Refresh every 30 seconds

    if (loading && !stats) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex h-screen items-center justify-center">
                    <div className="text-center">
                        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
                        <p className="mt-2 text-sm text-muted-foreground">Loading statistik...</p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto p-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Ringkasan statistik sistem antrian hari ini
                    </p>
                </div>

                {/* Main Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Antrian Hari Ini</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.total_today ?? 0}</div>
                            <p className="text-xs text-muted-foreground">
                                Tiket yang dibuat hari ini
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Selesai Dilayani</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats?.done_today ?? 0}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats?.total_today ? 
                                    `${Math.round((stats.done_today / stats.total_today) * 100)}% dari total` 
                                    : 'Belum ada antrian'
                                }
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Sedang Dilayani</CardTitle>
                            <Activity className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{stats?.currently_serving ?? 0}</div>
                            <p className="text-xs text-muted-foreground">
                                Loket aktif sekarang
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu</CardTitle>
                            <Clock className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats?.waiting ?? 0}</div>
                            <p className="text-xs text-muted-foreground">
                                Antrian belum dipanggil
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Average Service Time */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Timer className="h-5 w-5" />
                            Waktu Pelayanan Rata-rata
                        </CardTitle>
                        <CardDescription>
                            Durasi rata-rata dari pemanggilan hingga selesai
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">
                            {stats?.avg_service_time ?? 0} <span className="text-xl text-muted-foreground">menit</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Statistics by Service */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Statistik per Layanan
                            </CardTitle>
                            <CardDescription>
                                Ringkasan antrian untuk setiap layanan
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats?.services?.map((service) => (
                                    <div key={service.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                                        <div className="space-y-1">
                                            <p className="font-medium">{service.name}</p>
                                            <div className="flex gap-2 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <CheckCircle className="h-3 w-3 text-green-600" />
                                                    {service.done_today} selesai
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Activity className="h-3 w-3 text-orange-600" />
                                                    {service.serving} dilayani
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3 text-blue-600" />
                                                    {service.waiting} menunggu
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xl font-bold">{service.total_today}</div>
                                            <p className="text-xs text-muted-foreground">Total</p>
                                        </div>
                                    </div>
                                ))}
                                
                                {!stats?.services?.length && (
                                    <p className="text-center text-sm text-muted-foreground py-4">
                                        Belum ada data layanan
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Performa Loket
                            </CardTitle>
                            <CardDescription>
                                Jumlah antrian yang diselesaikan per loket
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats?.counters?.map((counter) => (
                                    <div key={counter.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                                        <div className="space-y-1">
                                            <p className="font-medium">{counter.name}</p>
                                            <div className="flex gap-2 items-center">
                                                <Badge variant="outline" className="text-xs">
                                                    {counter.service.name}
                                                </Badge>
                                                {counter.serving > 0 && (
                                                    <Badge variant="default" className="text-xs bg-orange-600">
                                                        Sedang Aktif
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-green-600">
                                                {counter.done_today}
                                            </div>
                                            <p className="text-xs text-muted-foreground">Selesai</p>
                                        </div>
                                    </div>
                                ))}
                                
                                {!stats?.counters?.length && (
                                    <p className="text-center text-sm text-muted-foreground py-4">
                                        Belum ada data counter
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
