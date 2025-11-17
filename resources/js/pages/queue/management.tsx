import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useQueueStatus, useQueueActions, useCounters, useCurrentTicket, useSoundSystem, useNotifications, useCounterStats } from '@/hooks/useQueue';
import { Volume2, VolumeX, Phone, Users, Clock, RotateCcw, CheckCircle, AlertCircle, PlayCircle, StopCircle, Info, FastForward, X, Zap } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';

export default function Management() {
  const { data, refetch: refetchQueueStatus } = useQueueStatus();
  const { counters } = useCounters();
  const [selectedCounter, setSelectedCounter] = useState<number | null>(null);
  const { currentTicket, refetch: refetchCurrentTicket } = useCurrentTicket(selectedCounter);
  const { stats, refetch: refetchStats } = useCounterStats(selectedCounter);
  const { callNext, recall, finish, loading } = useQueueActions();
  const { isEnabled, volume, playTicketCall, toggleSound, updateVolume } = useSoundSystem();
  const { notification, showNotification } = useNotifications();
  const [isServing, setIsServing] = useState(false);
  const [servingTicket, setServingTicket] = useState<any>(null); // Local ticket state
  const [autoCallNext, setAutoCallNext] = useState(() => {
    return localStorage.getItem('autoCallNext') === 'true';
  });
  
  // Use ref to track latest state for callbacks
  const isServingRef = useRef(isServing);
  const servingTicketRef = useRef(servingTicket);
  const autoCallNextRef = useRef(autoCallNext);
  
  // Keep refs in sync
  useEffect(() => { isServingRef.current = isServing; }, [isServing]);
  useEffect(() => { servingTicketRef.current = servingTicket; }, [servingTicket]);
  useEffect(() => { autoCallNextRef.current = autoCallNext; }, [autoCallNext]);

  const breadcrumbs = [
    { title: 'Antrian', href: '/queue/display' },
    { title: 'Kelola Antrian', href: '/queue/management' },
  ];

  // Save auto-call preference
  useEffect(() => {
    localStorage.setItem('autoCallNext', autoCallNext.toString());
  }, [autoCallNext]);

  // Update serving status when ticket changes
  useEffect(() => {
    if (currentTicket) {
      setIsServing(true);
      setServingTicket(currentTicket);
    } else {
      setIsServing(false);
      setServingTicket(null);
    }
  }, [currentTicket]);

  // Reset when counter changes
  useEffect(() => {
    setIsServing(false);
    setServingTicket(null);
  }, [selectedCounter]);

  const handleCallNext = useCallback(async () => {
    console.log('handleCallNext: Called, isServing=', isServingRef.current, 'servingTicket=', servingTicketRef.current);
    
    if (!selectedCounter) {
      showNotification('Pilih counter terlebih dahulu', 'warning');
      return;
    }

    // Check using ref for latest state
    if (isServingRef.current && servingTicketRef.current) {
      console.log('handleCallNext: Already serving, blocked');
      showNotification('Selesaikan pelayanan saat ini terlebih dahulu', 'warning');
      return;
    }

    try {
      console.log('handleCallNext: Calling API...');
      const ticket = await callNext(selectedCounter);
      console.log('handleCallNext: Got ticket:', ticket);
      
      if (ticket) {
        // Immediately set serving state with ticket
        setIsServing(true);
        setServingTicket(ticket);
        
        // Play sound notification
        const counter = counters?.find(c => c.id === selectedCounter);
        if (counter && isEnabled) {
          setTimeout(() => {
            playTicketCall(ticket.number_str, counter.service.name, counter.name);
          }, 300);
        }
        
        // Refresh data in background
        setTimeout(() => {
          refetchCurrentTicket();
          refetchQueueStatus();
          refetchStats();
        }, 500);
        
        showNotification(`Memanggil antrian ${ticket.number_str}`, 'success');
      } else {
        console.log('handleCallNext: No ticket returned (no waiting tickets)');
      }
    } catch (error) {
      console.error('handleCallNext: Error:', error);
      showNotification('Gagal memanggil antrian', 'error');
    }
  }, [selectedCounter, callNext, counters, isEnabled, playTicketCall, refetchCurrentTicket, refetchQueueStatus, refetchStats, showNotification]);

  const handleRecall = useCallback(async () => {
    if (!servingTicket || !selectedCounter) return;

    try {
      const ticket = await recall(servingTicket.id);
      if (ticket) {
        // Play sound notification
        const counter = counters?.find(c => c.id === selectedCounter);
        if (counter && isEnabled) {
          setTimeout(() => {
            playTicketCall(ticket.number_str, counter.service.name, counter.name);
          }, 300);
        }
        showNotification(`Memanggil ulang antrian ${ticket.number_str}`, 'info');
      }
    } catch (error) {
      showNotification('Gagal memanggil ulang', 'error');
    }
  }, [servingTicket, selectedCounter, recall, counters, isEnabled, playTicketCall, showNotification]);

  const handleFinish = useCallback(async () => {
    if (!servingTicketRef.current) {
      console.log('handleFinish: No servingTicket');
      return;
    }

    console.log('handleFinish: Starting...', servingTicketRef.current);
    console.log('handleFinish: autoCallNext state:', autoCallNextRef.current);

    try {
      const finishedTicketNumber = servingTicketRef.current.number_str;
      const ticket = await finish(servingTicketRef.current.id);
      
      console.log('handleFinish: Response from API:', ticket);
      
      if (ticket !== null) {
        console.log('handleFinish: Success, clearing state');
        setIsServing(false);
        setServingTicket(null);
        
        // Refetch semua data dulu
        console.log('handleFinish: Refetching data...');
        await Promise.all([
          refetchCurrentTicket(),
          refetchQueueStatus(),
          refetchStats()
        ]);
        console.log('handleFinish: Data refetched');
        
        showNotification(`Pelayanan ${finishedTicketNumber} selesai`, 'success');

        // Auto call next if enabled - setelah data refreshed
        if (autoCallNextRef.current && selectedCounter) {
          console.log('handleFinish: Auto-call enabled! Will call next in 1s...');
          setTimeout(() => {
            console.log('handleFinish: Triggering auto-call now');
            handleCallNext();
          }, 1000);
        } else {
          console.log('handleFinish: Auto-call NOT enabled. autoCallNext=', autoCallNextRef.current, 'selectedCounter=', selectedCounter);
        }
      } else {
        console.error('handleFinish: API returned null');
        showNotification('Gagal menyelesaikan pelayanan - Response null', 'error');
      }
    } catch (error) {
      console.error('handleFinish: Error caught:', error);
      showNotification('Gagal menyelesaikan pelayanan', 'error');
    }
  }, [selectedCounter, finish, refetchCurrentTicket, refetchQueueStatus, refetchStats, showNotification, handleCallNext]);

  const handleFinishAndCallNext = useCallback(async () => {
    if (!servingTicketRef.current) {
      console.log('handleFinishAndCallNext: No servingTicket');
      return;
    }

    console.log('handleFinishAndCallNext: Starting...', servingTicketRef.current);

    try {
      const finishedTicketNumber = servingTicketRef.current.number_str;
      const ticket = await finish(servingTicketRef.current.id);
      
      console.log('handleFinishAndCallNext: Response from API:', ticket);
      
      if (ticket !== null) {
        console.log('handleFinishAndCallNext: Success, clearing state');
        setIsServing(false);
        setServingTicket(null);
        showNotification(`Pelayanan ${finishedTicketNumber} selesai`, 'success');

        // Refetch data dulu sebelum call next
        console.log('handleFinishAndCallNext: Refetching data...');
        await Promise.all([
          refetchCurrentTicket(),
          refetchQueueStatus(),
          refetchStats()
        ]);
        console.log('handleFinishAndCallNext: Data refetched');

        // Wait a moment then call next
        console.log('handleFinishAndCallNext: Calling next in 1s...');
        setTimeout(() => {
          console.log('handleFinishAndCallNext: Triggering call next now');
          handleCallNext();
        }, 1000);
      } else {
        console.error('handleFinishAndCallNext: API returned null');
        showNotification('Gagal menyelesaikan pelayanan - Response null', 'error');
      }
    } catch (error) {
      console.error('handleFinishAndCallNext: Error caught:', error);
      showNotification('Gagal menyelesaikan pelayanan', 'error');
    }
  }, [finish, refetchCurrentTicket, refetchQueueStatus, refetchStats, showNotification, handleCallNext]);

  const handleSkip = useCallback(async () => {
    if (!servingTicketRef.current || !selectedCounter) return;

    if (window.confirm('Apakah Anda yakin ingin melewati antrian ini?')) {
      try {
        const skippedTicket = servingTicketRef.current.number_str;
        const ticket = await finish(servingTicketRef.current.id);
        
        if (ticket) {
          setIsServing(false);
          setServingTicket(null);
          showNotification(`Antrian ${skippedTicket} dilewati`, 'warning');
          
          // Refetch data
          await Promise.all([
            refetchCurrentTicket(),
            refetchQueueStatus(),
            refetchStats()
          ]);
          
          // Automatically call next
          setTimeout(() => {
            handleCallNext();
          }, 1000);
        }
      } catch (error) {
        showNotification('Gagal melewati antrian', 'error');
      }
    }
  }, [selectedCounter, finish, refetchCurrentTicket, refetchQueueStatus, refetchStats, showNotification, handleCallNext]);

  const handleTestSound = useCallback(() => {
    const counter = counters?.find(c => c.id === selectedCounter);
    if (counter) {
      playTicketCall('A001', counter.service.name, counter.name);
      showNotification('Test suara diputar', 'info');
    }
  }, [counters, selectedCounter, playTicketCall, showNotification]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Kelola Antrian" />
      
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Panel Operator Antrian</h1>
            <p className="text-muted-foreground">Kelola dan panggil antrian dengan mudah</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleSound}
              title={isEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
            >
              {isEnabled ? (
                <Volume2 className="h-4 w-4 text-green-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-red-600" />
              )}
            </Button>
          </div>
        </div>

        {/* Notification Alert */}
        {notification && (
          <Alert variant={notification.type === 'error' ? 'destructive' : 'default'}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{notification.message}</AlertDescription>
          </Alert>
        )}

        {/* Settings Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Sound Control */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                Pengaturan Suara
              </CardTitle>
              <CardDescription>
                {isEnabled ? 'Suara aktif - Akan berbunyi saat memanggil antrian' : 'Suara dimatikan'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEnabled && (
                <>
                  <div className="flex items-center gap-4">
                    <VolumeX className="h-4 w-4 text-muted-foreground" />
                    <Slider
                      value={[volume * 100]}
                      onValueChange={(value) => updateVolume(value[0] / 100)}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium w-12 text-right">{Math.round(volume * 100)}%</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleTestSound}
                    disabled={!selectedCounter}
                    className="w-full"
                  >
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Test Suara
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Workflow Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Pengaturan Otomatis
              </CardTitle>
              <CardDescription>
                Optimalkan alur kerja operator
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between space-x-2">
                <div className="flex-1">
                  <Label htmlFor="auto-call" className="text-sm font-medium">
                    Panggil Otomatis Setelah Selesai
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Otomatis memanggil antrian berikutnya setelah selesai melayani
                  </p>
                </div>
                <Switch
                  id="auto-call"
                  checked={autoCallNext}
                  onCheckedChange={setAutoCallNext}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pilih Counter</CardTitle>
          </CardHeader>
          <CardContent>
            <Select 
              value={selectedCounter?.toString() || ''} 
              onValueChange={(value) => setSelectedCounter(Number(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih counter yang akan dikelola" />
              </SelectTrigger>
              <SelectContent>
                {counters?.map((counter) => (
                  <SelectItem key={counter.id} value={counter.id.toString()}>
                    {counter.name} - {counter.service.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedCounter && (
          <>
            {/* Current Ticket - Main Action Card */}
            <Card className={`border-2 ${isServing ? 'border-orange-500 bg-orange-50 dark:bg-orange-950' : 'border-blue-500'}`}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    {isServing ? (
                      <StopCircle className="h-5 w-5 text-orange-600 animate-pulse" />
                    ) : (
                      <Phone className="h-5 w-5 text-blue-600" />
                    )}
                    {isServing ? 'Sedang Melayani' : 'Siap Memanggil'}
                  </span>
                  {isServing && (
                    <Badge variant="default" className="bg-orange-600">
                      Proses
                    </Badge>
                  )}
                  {!isServing && (
                    <Badge variant="default" className="bg-blue-600">
                      Idle
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  {isServing 
                    ? 'Selesaikan pelayanan ini sebelum memanggil antrian berikutnya' 
                    : 'Klik tombol untuk memanggil antrian berikutnya'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isServing && servingTicket ? (
                  <div className="space-y-6">
                    {/* Ticket Display */}
                    <div className="text-center py-6 bg-white dark:bg-gray-900 rounded-lg border-2 border-dashed border-orange-400">
                      <p className="text-sm text-muted-foreground mb-2">Nomor Antrian Sedang Dilayani</p>
                      <div className="text-7xl font-bold text-orange-600 mb-3">
                        {servingTicket.number_str}
                      </div>
                      <Badge variant="outline" className="text-base px-4 py-1 border-orange-400 text-orange-600">
                        {servingTicket.status === 'called' ? 'Sedang Dilayani' : servingTicket.status}
                      </Badge>
                    </div>

                    <Separator />

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      {/* Primary Actions when Serving */}
                      <div className="space-y-2">
                        {/* Main Action: Finish Only */}
                        <Button
                          onClick={handleFinish}
                          disabled={loading}
                          size="lg"
                          className="w-full bg-green-600 hover:bg-green-700 h-14 text-lg"
                        >
                          <CheckCircle className="mr-2 h-6 w-6" />
                          SELESAIKAN PELAYANAN
                          {autoCallNext && (
                            <span className="ml-2 text-xs opacity-90">(Auto Panggil Next)</span>
                          )}
                        </Button>

                        {/* Quick Action: Finish + Call Next */}
                        {!autoCallNext && (
                          <Button
                            onClick={handleFinishAndCallNext}
                            disabled={loading}
                            size="lg"
                            variant="default"
                            className="w-full bg-blue-600 hover:bg-blue-700 h-12"
                          >
                            <FastForward className="mr-2 h-5 w-5" />
                            Selesai & Panggil Berikutnya
                          </Button>
                        )}
                      </div>

                      {/* Secondary Actions */}
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          onClick={handleRecall}
                          variant="outline"
                          disabled={loading}
                          className="border-blue-300 text-blue-600 hover:bg-blue-50"
                        >
                          <RotateCcw className="mr-2 h-4 w-4" />
                          Panggil Ulang
                        </Button>
                        <Button
                          onClick={handleSkip}
                          variant="outline"
                          disabled={loading}
                          className="text-orange-600 hover:text-orange-700 border-orange-300 hover:bg-orange-50"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Lewati Antrian
                        </Button>
                      </div>
                    </div>

                    {/* Info Tips */}
                    <Alert className="bg-orange-50 border-orange-200">
                      <Info className="h-4 w-4 text-orange-600" />
                      <AlertDescription className="text-xs space-y-1 text-orange-900">
                        <div><strong>Tips Operator:</strong></div>
                        <ul className="list-disc list-inside space-y-0.5 ml-2">
                          <li><strong>Selesaikan Pelayanan:</strong> Untuk finish pelayanan pasien ini</li>
                          <li><strong>Selesai & Panggil Berikutnya:</strong> Langsung memanggil antrian berikutnya (lebih cepat)</li>
                          <li><strong>Panggil Ulang:</strong> Jika pasien belum datang atau tidak mendengar</li>
                          <li><strong>Lewati Antrian:</strong> Skip antrian ini dan panggil berikutnya</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Phone className="h-16 w-16 mx-auto mb-4 text-blue-600" />
                    <p className="text-lg font-medium mb-2">
                      Tidak ada antrian yang sedang dilayani
                    </p>
                    <p className="text-sm text-muted-foreground mb-6">
                      {(() => {
                        const counter = counters?.find(c => c.id === selectedCounter);
                        const service = data?.services?.find(s => s.service === counter?.service.name);
                        const waitingCount = service?.total_waiting || 0;
                        
                        if (waitingCount > 0) {
                          return `Ada ${waitingCount} antrian menunggu untuk ${counter?.service.name}`;
                        }
                        return 'Tidak ada antrian menunggu saat ini';
                      })()}
                    </p>
                    <Button 
                      onClick={handleCallNext} 
                      disabled={loading || (() => {
                        const counter = counters?.find(c => c.id === selectedCounter);
                        const service = data?.services?.find(s => s.service === counter?.service.name);
                        return (service?.total_waiting || 0) === 0;
                      })()}
                      size="lg"
                      className="bg-blue-600 hover:bg-blue-700 h-14 text-lg px-8"
                    >
                      <Phone className="mr-2 h-5 w-5" />
                      {(() => {
                        const counter = counters?.find(c => c.id === selectedCounter);
                        const service = data?.services?.find(s => s.service === counter?.service.name);
                        const waitingCount = service?.total_waiting || 0;
                        
                        if (waitingCount > 0) {
                          return `PANGGIL ANTRIAN (${waitingCount} Menunggu)`;
                        }
                        return 'Tidak Ada Antrian';
                      })()}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Statistics - Untuk Counter yang dipilih saja */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Menunggu</CardTitle>
                  <Clock className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {stats?.waiting ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Antrian menunggu</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Sedang Dilayani</CardTitle>
                  <Users className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">
                    {stats?.currently_serving ?? (isServing ? 1 : 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">Counter ini</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Selesai Hari Ini</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {stats?.done_today ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Total dilayani</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Daftar Antrian Berikutnya</span>
                  <Badge variant="outline" className="text-sm">
                    {(() => {
                      const counter = counters?.find(c => c.id === selectedCounter);
                      const service = data?.services?.find(s => s.service === counter?.service.name);
                      const waitingCount = service?.total_waiting || 0;
                      return `${waitingCount} Menunggu`;
                    })()}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {(() => {
                    const counter = counters?.find(c => c.id === selectedCounter);
                    return `Antrian untuk layanan ${counter?.service.name}`;
                  })()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(() => {
                    const counter = counters?.find(c => c.id === selectedCounter);
                    const service = data?.services?.find(s => s.service === counter?.service.name);
                    const nextTickets = service?.next || [];
                    
                    if (nextTickets.length === 0) {
                      return (
                        <div className="text-center py-8 text-muted-foreground">
                          <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p className="font-medium">Tidak ada antrian menunggu</p>
                          <p className="text-sm mt-1">Semua antrian sudah dilayani</p>
                        </div>
                      );
                    }
                    
                    return nextTickets.slice(0, 10).map((ticketNumber, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between rounded-lg border p-3 transition-colors ${
                          index === 0 ? 'bg-blue-50 border-blue-300 dark:bg-blue-950' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                            index === 0 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                          } text-sm font-bold`}>
                            {index + 1}
                          </div>
                          <div className={`text-2xl font-bold ${
                            index === 0 ? 'text-blue-600' : 'text-muted-foreground'
                          }`}>
                            {ticketNumber}
                          </div>
                        </div>
                        <Badge variant={index === 0 ? 'default' : 'outline'} className={
                          index === 0 ? 'bg-blue-600' : ''
                        }>
                          {index === 0 ? 'Berikutnya' : 'Menunggu'}
                        </Badge>
                      </div>
                    ));
                  })()}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
