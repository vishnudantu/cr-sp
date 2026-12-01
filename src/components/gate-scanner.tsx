"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat, type Result } from "@zxing/library"
import { CheckCircle, XCircle, AlertCircle, Loader2, Camera, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ScanResult {
  ok: boolean
  result: string
  serial?: {
    serialNumber: string
    status: string
    matchId: string
    categoryId: string
    issuanceId?: string
  }
  reason?: string
  match?: { id: string; title: string }
}

interface GateScannerProps {
  matchId: string
  onScan?: (result: ScanResult) => void
  location?: string
}

export function GateScanner({ matchId, onScan, location }: GateScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [scanning, setScanning] = useState(false)
  const [lastResult, setLastResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<{ valid: number; invalid: number; total: number }>({ valid: 0, invalid: 0, total: 0 })
  const scanCooldownRef = useRef(false)
  const animationFrameRef = useRef<number>()
  const zxingReaderRef = useRef<BrowserMultiFormatReader | null>(null)
  const nativeDetectorRef = useRef<{ detect: (source: HTMLCanvasElement) => Promise<Array<{ rawValue: string }>> } | null>(null)

  // Pick the best available decoder once on mount. Native BarcodeDetector is
  // faster on supported browsers; ZXing covers everything else (iOS Safari,
  // Firefox, older Android WebViews).
  useEffect(() => {
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      try {
        const Detector = (window as unknown as {
          BarcodeDetector: new (options: { formats: string[] }) => {
            detect: (source: HTMLCanvasElement) => Promise<Array<{ rawValue: string }>>
          }
        }).BarcodeDetector
        nativeDetectorRef.current = new Detector({ formats: ["qr_code"] })
      } catch {
        nativeDetectorRef.current = null
      }
    }
    if (!nativeDetectorRef.current) {
      const hints = new Map()
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE])
      zxingReaderRef.current = new BrowserMultiFormatReader(hints)
    }
    return () => {
      zxingReaderRef.current?.reset()
      zxingReaderRef.current = null
      nativeDetectorRef.current = null
    }
  }, [])

  // Start camera
  const startCamera = useCallback(async () => {
    if (stream) return
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        await videoRef.current.play()
      }
    } catch (err) {
      setError("Camera access denied. Please allow camera permissions.")
      console.error(err)
    }
  }, [stream])

  // Stop camera
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
  }, [stream])

  // Scan loop: native BarcodeDetector when available, ZXing as fallback.
  const scanLoop = useCallback(async () => {
    if (!scanning || !videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx || video.readyState < 2 || !video.videoWidth) {
      animationFrameRef.current = requestAnimationFrame(scanLoop)
      return
    }

    // Match video dimensions
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0)

    try {
      if (nativeDetectorRef.current) {
        const barcodes = await nativeDetectorRef.current.detect(canvas)
        if (barcodes.length > 0) {
          await handleDetection(barcodes[0].rawValue)
          return
        }
      } else if (zxingReaderRef.current) {
        // decodeFromVideoDevice manages its own decode loop and camera stream.
        // We already have a stream from startCamera, so use decodeFromStream
        // with a fresh stream from the same device instead.
        const stream = video.srcObject as MediaStream | null
        if (stream) {
          zxingReaderRef.current.decodeFromStream(
            stream,
            video,
            (decoded: Result) => {
              if (decoded) {
                zxingReaderRef.current?.reset()
                void handleDetection(decoded.getText())
              }
              // NotFoundException fires every frame with no QR in view — ignore it.
            },
          )
        }
        // ZXing owns the decode loop now; stop our requestAnimationFrame loop.
        return
      }
    } catch {
      // Decoder failed on this frame — retry on the next one.
    }

    animationFrameRef.current = requestAnimationFrame(scanLoop)
  }, [scanning])

  const handleDetection = async (rawValue: string) => {
    if (scanCooldownRef.current) return
    scanCooldownRef.current = true

    try {
      const res = await fetch("/api/gate-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: rawValue,
          matchId,
          deviceInfo: navigator.userAgent,
          location,
        }),
      })
      const data = await res.json()
      const result: ScanResult = { ok: data.success, result: data.result, serial: data.serial, reason: data.reason, match: data.match }
      setLastResult(result)
      setStats((s) => ({ valid: s.valid + (result.ok ? 1 : 0), invalid: s.invalid + (result.ok ? 0 : 1), total: s.total + 1 }))
      onScan?.(result)

      // Haptic feedback on mobile
      if ("vibrate" in navigator) navigator.vibrate(result.ok ? [50] : [100, 50, 100])
    } catch (err) {
      console.error(err)
      setError("Scan request failed")
    } finally {
      // Cooldown to prevent double-scans
      setTimeout(() => (scanCooldownRef.current = false), 1500)
    }
  }

  // Start/stop scanning
  useEffect(() => {
    if (scanning) {
      startCamera()
      animationFrameRef.current = requestAnimationFrame(scanLoop)
    } else {
      stopCamera()
    }
    return () => {
      stopCamera()
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
    }
  }, [scanning, startCamera, stopCamera, scanLoop])

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), [stopCamera])

  const statusColor = lastResult
    ? lastResult.ok
      ? "bg-green-500"
      : "bg-red-500"
    : "bg-gray-400"

  const statusIcon = lastResult
    ? lastResult.ok
      ? <CheckCircle className="h-6 w-6" />
      : <XCircle className="h-6 w-6" />
    : <Zap className="h-6 w-6 animate-pulse" />

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Camera className="h-4 w-4" />
          Gate Scanner
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Camera Viewfinder */}
        <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            muted
            aria-label="Camera feed for QR scanning"
          />
          {stream && scanning && (
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-0" aria-hidden="true" />
          )}
          {/* Viewfinder overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative w-48 h-48">
              <div className="absolute inset-0 border-2 border-primary/50 rounded-lg" />
              <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-primary" />
              <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-primary" />
              <div className="absolute -bottom-3 -left-3 w-6 h-6 border-b-2 border-l-2 border-primary" />
              <div className="absolute -bottom-3 -right-3 w-6 h-6 border-b-2 border-r-2 border-primary" />
            </div>
          </div>
          {!stream && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white p-4">
              <Camera className="h-12 w-12 opacity-50" />
              <p className="text-center">Camera not available</p>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className={cn("flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors", statusColor)}>
          {statusIcon}
          <span className="font-medium text-white capitalize">
            {lastResult
              ? lastResult.ok
                ? `Valid — ${lastResult.serial?.serialNumber}`
                : `Invalid — ${lastResult.reason}`
              : scanning
              ? "Scanning…"
              : "Ready to scan"}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 bg-red-50 rounded-lg">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-700">{stats.valid}</div>
            <div className="text-xs text-green-600">Valid</div>
          </div>
          <div className="p-2 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-700">{stats.invalid}</div>
            <div className="text-xs text-red-600">Invalid</div>
          </div>
          <div className="p-2 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-700">{stats.total}</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3">
          <Button
            variant={scanning ? "destructive" : "default"}
            size="lg"
            className="flex-1"
            onClick={() => setScanning(!scanning)}
            disabled={!stream && !scanning}
            onMouseDown={scanning ? undefined : startCamera}
          >
            {scanning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Stop Scanning
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Start Scanning
              </>
            )}
          </Button>
          <Button variant="outline" size="lg" onClick={() => setLastResult(null)}>
            Clear
          </Button>
        </div>

        {/* Last Scan Detail */}
        {lastResult && (
          <div className={cn("p-3 rounded-lg text-sm", lastResult.ok ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200")}>
            <div className="font-medium">{lastResult.ok ? "✓ Ticket Valid" : "✗ Scan Rejected"}</div>
            {lastResult.serial && (
              <div className="mt-1 space-y-1 text-xs">
                <div><span className="font-medium">Serial:</span> {lastResult.serial.serialNumber}</div>
                <div><span className="font-medium">Status:</span> {lastResult.serial.status}</div>
                <div><span className="font-medium">Match:</span> {lastResult.match?.title ?? lastResult.serial.matchId}</div>
              </div>
            )}
            {!lastResult.ok && lastResult.reason && (
              <div className="mt-1 text-xs"><span className="font-medium">Reason:</span> {lastResult.reason}</div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}