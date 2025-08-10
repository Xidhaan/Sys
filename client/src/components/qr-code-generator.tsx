import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Download, QrCode, Printer } from "lucide-react";

interface QRCodeGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QRCodeGenerator({ isOpen, onClose }: QRCodeGeneratorProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [qrCodes, setQrCodes] = useState<Array<{ table: string; url: string }>>([]);

  const generateQRCode = async (table: string, menuUrl: string) => {
    // Using a simple QR code service - in production you might want to use a more robust solution
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(menuUrl)}`;
    return qrApiUrl;
  };

  const handleGenerateQR = async () => {
    if (!tableNumber) return;

    const baseUrl = window.location.origin;
    const menuUrl = `${baseUrl}?table=${tableNumber}`;
    const qrCodeUrl = await generateQRCode(tableNumber, menuUrl);
    
    setQrCodes(prev => [...prev, { table: tableNumber, url: qrCodeUrl }]);
    setTableNumber("");
  };

  const handleGenerateMultiple = async () => {
    const tables = [];
    for (let i = 1; i <= 20; i++) {
      const baseUrl = window.location.origin;
      const menuUrl = `${baseUrl}?table=${i}`;
      const qrCodeUrl = await generateQRCode(i.toString(), menuUrl);
      tables.push({ table: i.toString(), url: qrCodeUrl });
    }
    setQrCodes(tables);
  };

  const handleDownloadQR = (table: string, url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `3S-Lounge-Table-${table}-QR.png`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintAll = () => {
    const printContent = qrCodes.map(qr => `
      <div style="page-break-inside: avoid; margin: 20px; text-align: center; border: 2px solid #654321; padding: 20px; width: 250px; display: inline-block;">
        <h2 style="color: #654321; font-family: Arial; margin-bottom: 10px;">3S Lounge</h2>
        <h3 style="color: #333; font-family: Arial; margin-bottom: 15px;">Table ${qr.table}</h3>
        <img src="${qr.url}" alt="QR Code for Table ${qr.table}" style="width: 200px; height: 200px;">
        <p style="font-size: 12px; color: #666; margin-top: 10px;">Scan to view menu</p>
      </div>
    `).join('');

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>3S Lounge QR Codes</title>
            <style>
              body { margin: 0; padding: 20px; }
              @media print {
                body { margin: 0; }
              }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" data-testid="qr-generator">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            Table QR Code Generator
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Generate Single QR */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Generate Single Table QR Code</h3>
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="table-number">Table Number</Label>
                <Input
                  id="table-number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Enter table number"
                  data-testid="table-number-input"
                />
              </div>
              <Button
                onClick={handleGenerateQR}
                disabled={!tableNumber}
                className="bg-[#654321] hover:bg-[#4A2C17] self-end"
                data-testid="generate-single-qr"
              >
                Generate QR
              </Button>
            </div>
          </div>

          {/* Generate Multiple QRs */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Generate Multiple QR Codes</h3>
            <Button
              onClick={handleGenerateMultiple}
              variant="outline"
              className="w-full"
              data-testid="generate-multiple-qr"
            >
              Generate QR Codes for Tables 1-20
            </Button>
          </div>

          {/* Generated QR Codes */}
          {qrCodes.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Generated QR Codes ({qrCodes.length})</h3>
                <Button
                  onClick={handlePrintAll}
                  variant="outline"
                  className="flex items-center gap-2"
                  data-testid="print-all-qr"
                >
                  <Printer className="w-4 h-4" />
                  Print All
                </Button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {qrCodes.map((qr, index) => (
                  <Card key={index} className="text-center">
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-[#654321]">Table {qr.table}</h4>
                        <img 
                          src={qr.url} 
                          alt={`QR Code for Table ${qr.table}`}
                          className="w-full aspect-square object-contain border rounded"
                          data-testid={`qr-code-table-${qr.table}`}
                        />
                        <Button
                          onClick={() => handleDownloadQR(qr.table, qr.url)}
                          size="sm"
                          variant="outline"
                          className="w-full text-xs"
                          data-testid={`download-qr-${qr.table}`}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose} variant="outline" data-testid="close-qr-generator">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}