<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShiftResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'late_after' => $this->late_after,
            'overtime_after' => $this->overtime_after,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
