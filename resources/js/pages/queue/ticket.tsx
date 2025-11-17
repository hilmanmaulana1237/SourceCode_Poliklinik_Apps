import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useServices, useQueueActions } from '@/hooks/useQueue';
import { 
  Printer, 
  Ticket, 
  Users, 
  Clock, 
  CheckCircle2,
  ArrowLeft,
  Calendar,
  Building2,
  Sparkles
} from 'lucide-react';
import { useState } from 'react';

export default function TicketPage() {
  const { services, loading } = useServices();
  const { generateTicket, loading: generating } = useQueueActions();
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [generatedTicket, setGeneratedTicket] = useState<any>(null);

  const breadcrumbs = [
    { title: 'Antrian', href: '/queue/display' },
    { title: 'Ambil Tiket', href: '/queue/ticket' },
  ];

  const handleGenerateTicket = async () => {
    if (!selectedService) return;

    const ticket = await generateTicket(selectedService);
    if (ticket) {
      setGeneratedTicket(ticket);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Ambil Tiket" />
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Ambil Tiket" />
      
      <div className="min-h-screen p-6">
        <div className="container mx-auto max-w-6xl">
          {!generatedTicket ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center mb-8 space-y-2">
                <div className="flex items-center justify-center mb-4">
                  <div className="bg-primary/10 p-4 rounded-full">
                    <Ticket className="h-12 w-12 text-primary" />
                  </div>
                </div>
                <h1 className="text-4xl font-bold tracking-tight">Ambil Tiket Antrian</h1>
                <p className="text-lg text-muted-foreground">
                  Pilih layanan yang Anda butuhkan dan dapatkan nomor antrian
                </p>
              </div>

              {/* Info Alert */}
              <Alert className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/50">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-blue-900 dark:text-blue-100">
                  Sistem antrian digital memudahkan Anda untuk mendapatkan layanan tanpa menunggu lama. 
                  Pilih layanan di bawah ini dan ambil nomor antrian Anda.
                </AlertDescription>
              </Alert>

              {/* Service Selection */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <h2 className="text-xl font-semibold">Pilih Layanan</h2>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {services?.map((service) => {
                    const isSelected = selectedService === service.id;
                    return (
                      <Card
                        key={service.id}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${
                          isSelected 
                            ? 'border-2 border-primary shadow-lg ring-2 ring-primary/20' 
                            : 'border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedService(service.id)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="flex items-center gap-2 text-lg">
                                <div className={`p-2 rounded-lg ${
                                  isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                                }`}>
                                  <Users className="h-4 w-4" />
                                </div>
                                {service.name}
                              </CardTitle>
                              <CardDescription className="mt-1">
                                Kode: {service.code}
                              </CardDescription>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="h-5 w-5 text-primary animate-in fade-in zoom-in" />
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Badge 
                            variant={isSelected ? "default" : "secondary"} 
                            className="w-full justify-center text-sm font-semibold"
                          >
                            Antrian: {service.prefix}-XXX
                          </Badge>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Action Button */}
              <Card className="border-2">
                <CardContent className="pt-6">
                  <Button
                    onClick={handleGenerateTicket}
                    disabled={!selectedService || generating}
                    size="lg"
                    className="w-full h-14 text-lg font-semibold"
                  >
                    {generating ? (
                      <>
                        <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Membuat Tiket...
                      </>
                    ) : (
                      <>
                        <Ticket className="mr-2 h-6 w-6" />
                        Ambil Nomor Antrian Sekarang
                      </>
                    )}
                  </Button>
                  {!selectedService && (
                    <p className="text-center text-sm text-muted-foreground mt-3">
                      Silakan pilih layanan terlebih dahulu
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <>
              {/* Print Styles */}
             <style
  dangerouslySetInnerHTML={{
    __html: `
/* --- HALAMAN CETAK --- */
@page {
  size: A5 portrait;     /* ganti ke A6/80mm sesuai kebutuhan */
  margin: 10mm;
}

/* --- GAYA CETAK --- */
@media print {
  /* Jaga warna & matikan efek yang bikin lari */
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    animation: none !important;
    transition: none !important;
    transform: none !important;
  }

  /* Sembunyikan semua kecuali konten cetak */
  body * { visibility: hidden !important; }
  #printable-ticket, #printable-ticket * { visibility: visible !important; }

  /* Posisi normal & center; hindari absolute */
  #printable-ticket {
    position: static !important;
    margin: 0 auto !important;
    width: 100% !important;
    max-width: 135mm !important; /* A5: area nyaman di dalam margin */
    padding: 0 !important;       /* padding halaman pakai @page margin */
  }

  /* Hilangkan shadow/ring agar bersih saat cetak */
  #printable-ticket .shadow,
  #printable-ticket .shadow-md,
  #printable-ticket .shadow-lg,
  #printable-ticket .shadow-xl,
  #printable-ticket .ring,
  #printable-ticket .ring-1,
  #printable-ticket .ring-2 {
    box-shadow: none !important;
    outline: none !important;
  }

  /* Warna teks agar pekat */
  #printable-ticket .text-primary,
  #printable-ticket .text-muted-foreground {
    color: #000 !important;
  }

  /* Sembunyikan elemen non-print (tombol, dsb.) */
  .no-print { display: none !important; }
}
`}}
/>

              {/* Success State */}
              <div className="mx-auto max-w-2xl">
                {/* Success Animation Header - Hidden on print */}
                <div className="no-print text-center mb-8 animate-in fade-in zoom-in duration-500">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                    <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
                  </div>
                  <h1 className="text-3xl font-bold mb-2">Tiket Berhasil Dibuat!</h1>
                  <p className="text-muted-foreground">
                    Nomor antrian Anda telah berhasil dibuat
                  </p>
                </div>

                {/* Printable Ticket Card */}
                <div id="printable-ticket">
                  <Card className="border-2 shadow-xl animate-in slide-in-from-bottom-4 duration-500">
                    <CardHeader className="text-center pb-6 bg-primary/5 dark:bg-primary/10">
                      <CardTitle className="text-2xl">Nomor Antrian Anda</CardTitle>
                      <CardDescription>Simpan nomor ini dan tunggu hingga dipanggil</CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-6 pt-6">
                      {/* Ticket Number Display */}
                      <div className="relative">
                        <div className="rounded-2xl border-4 border-dashed border-primary/30 bg-primary/5 dark:bg-primary/10 p-8 text-center">
                          <div className="mb-3">
                            <Badge variant="outline" className="text-sm font-semibold px-4 py-1">
                              {services.find(s => s.id === generatedTicket.service_id)?.name}
                            </Badge>
                          </div>
                          <div className="text-7xl md:text-8xl font-black text-primary tracking-wider">
                            {generatedTicket.number_str}
                          </div>
                          <p className="mt-4 text-sm text-muted-foreground font-medium">
                            Harap tunggu pemanggilan di layar display
                          </p>
                        </div>
                        
                        {/* Decorative corners */}
                        <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-primary rounded-tl-lg" />
                        <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-primary rounded-tr-lg" />
                        <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-primary rounded-bl-lg" />
                        <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-primary rounded-br-lg" />
                      </div>

                      <Separator />

                      {/* Ticket Details */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span className="font-medium">Waktu Dibuat</span>
                          </div>
                          <span className="font-semibold">
                            {new Date(generatedTicket.created_at).toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            <span className="font-medium">Layanan</span>
                          </div>
                          <Badge variant="secondary" className="font-semibold">
                            {services.find(s => s.id === generatedTicket.service_id)?.name}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span className="font-medium">Status</span>
                          </div>
                          <Badge variant="outline" className="font-semibold border-blue-500 text-blue-700 dark:text-blue-400">
                            Menunggu
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Action Buttons - Hidden on print */}
                <div className="no-print mt-6 space-y-3">
                  <Button 
                    onClick={handlePrint} 
                    variant="default" 
                    size="lg"
                    className="w-full h-12 text-base font-semibold"
                  >
                    <Printer className="mr-2 h-5 w-5" />
                    Cetak Tiket
                  </Button>
                  
                  <Button
                    onClick={() => {
                      setGeneratedTicket(null);
                      setSelectedService(null);
                    }}
                    variant="outline"
                    size="lg"
                    className="w-full h-12 text-base font-semibold"
                  >
                    <ArrowLeft className="mr-2 h-5 w-5" />
                    Ambil Tiket Baru
                  </Button>
                </div>

                {/* Info Box - Hidden on print */}
                <Alert className="no-print mt-6 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/50">
                  <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <AlertDescription className="text-amber-900 dark:text-amber-100 text-sm">
                    <strong>Perhatian:</strong> Pastikan Anda berada di area tunggu dan 
                    memperhatikan layar display untuk mendengar nomor antrian Anda dipanggil.
                  </AlertDescription>
                </Alert>

                {/* Additional Info - Hidden on print */}
                <div className="no-print mt-6 text-center text-sm text-muted-foreground">
                  <p>Terima kasih telah menggunakan sistem antrian digital kami</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
