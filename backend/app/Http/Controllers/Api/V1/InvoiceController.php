<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class InvoiceController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        $invoices = Invoice::query()
            ->with(['booking', 'guest'])
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search')->toString();
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('booking', fn ($b) => $b->where('booking_code', 'like', "%{$search}%"))
                    ->orWhereHas('guest', fn ($g) => $g->where('name', 'like', "%{$search}%"));
            })
            ->latest('issued_at')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => InvoiceResource::collection($invoices->items()),
            'meta' => [
                'current_page' => $invoices->currentPage(),
                'last_page' => $invoices->lastPage(),
                'per_page' => $invoices->perPage(),
                'total' => $invoices->total(),
            ],
        ], 'Daftar invoice.');
    }

    public function show(Invoice $invoice): JsonResponse
    {
        $invoice->load(['booking.room.roomType', 'guest']);

        return $this->successResponse(new InvoiceResource($invoice), 'Detail invoice.');
    }

    public function download(Invoice $invoice): Response
    {
        $invoice->load(['booking.room.roomType', 'guest']);

        $lines = [
            "INVOICE: {$invoice->invoice_number}",
            "Tanggal Terbit: {$invoice->issued_at?->toDateTimeString()}",
            "Kode Booking: {$invoice->booking?->booking_code}",
            "Nama Tamu: {$invoice->guest?->name}",
            "Kamar: {$invoice->booking?->room?->room_number}",
            str_repeat('-', 50),
        ];

        foreach ($invoice->line_items ?? [] as $item) {
            $lines[] = sprintf(
                '%s x%d @ %.2f = %.2f',
                $item['description'],
                $item['quantity'],
                $item['unit_price'],
                $item['total']
            );
        }

        $lines[] = str_repeat('-', 50);
        $lines[] = sprintf('Total Tagihan   : %.2f', (float) $invoice->total_amount);
        $lines[] = sprintf('Total Dibayar   : %.2f', (float) $invoice->paid_amount);
        $lines[] = sprintf('Deposit Digunakan: %.2f', (float) $invoice->deposit_used);
        $lines[] = sprintf('Deposit Kembali : %.2f', (float) $invoice->deposit_refunded);
        $lines[] = sprintf('Status          : %s', $invoice->status?->value ?? $invoice->status);

        $content = implode("\n", $lines);

        return response($content, 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$invoice->invoice_number}.txt\"",
        ]);
    }
}
