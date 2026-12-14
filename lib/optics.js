
  var bufferView;
  var base64ReverseLookup = new Uint8Array(123/*'z'+1*/);
  for (var i = 25; i >= 0; --i) {
    base64ReverseLookup[48+i] = 52+i; // '0-9'
    base64ReverseLookup[65+i] = i; // 'A-Z'
    base64ReverseLookup[97+i] = 26+i; // 'a-z'
  }
  base64ReverseLookup[43] = 62; // '+'
  base64ReverseLookup[47] = 63; // '/'
  /** @noinline Inlining this function would mean expanding the base64 string 4x times in the source code, which Closure seems to be happy to do. */
  function base64DecodeToExistingUint8Array(uint8Array, offset, b64) {
    var b1, b2, i = 0, j = offset, bLength = b64.length, end = offset + (bLength*3>>2) - (b64[bLength-2] == '=') - (b64[bLength-1] == '=');
    for (; i < bLength; i += 4) {
      b1 = base64ReverseLookup[b64.charCodeAt(i+1)];
      b2 = base64ReverseLookup[b64.charCodeAt(i+2)];
      uint8Array[j++] = base64ReverseLookup[b64.charCodeAt(i)] << 2 | b1 >> 4;
      if (j < end) uint8Array[j++] = b1 << 4 | b2 >> 2;
      if (j < end) uint8Array[j++] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i+3)];
    }
  }
function initActiveSegments(imports) {
  base64DecodeToExistingUint8Array(bufferView, 1048576, "9ijcPilcDz4zM7O+MzOzPgAAgL6uR+G+4XqUPvYo3L6amZk/9ihcP65Hob/2KFw/MzMzv/YonL9SuF4/zcyMv5qZWUCamRm/pHBNwM3MzL6amZk+mplpQAAAgD5xPWrAMzOzQGZmtkAAAMDAAADAQDMzs8AAANDAmpm5QJqZucA=");
}
function asmFunc(imports) {
 var buffer = new ArrayBuffer(1114112);
 var HEAP8 = new Int8Array(buffer);
 var HEAP16 = new Int16Array(buffer);
 var HEAP32 = new Int32Array(buffer);
 var HEAPU8 = new Uint8Array(buffer);
 var HEAPU16 = new Uint16Array(buffer);
 var HEAPU32 = new Uint32Array(buffer);
 var HEAPF32 = new Float32Array(buffer);
 var HEAPF64 = new Float64Array(buffer);
 var Math_imul = Math.imul;
 var Math_fround = Math.fround;
 var Math_abs = Math.abs;
 var Math_clz32 = Math.clz32;
 var Math_min = Math.min;
 var Math_max = Math.max;
 var Math_floor = Math.floor;
 var Math_ceil = Math.ceil;
 var Math_trunc = Math.trunc;
 var Math_sqrt = Math.sqrt;
 var global$1 = 1048832;
 function $0($0_1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) {
  $0_1 = $0_1 | 0;
  $1 = $1 | 0;
  $2 = $2 | 0;
  $3 = $3 | 0;
  $4 = $4 | 0;
  $5 = $5 | 0;
  $6 = $6 | 0;
  $7 = $7 | 0;
  $8 = $8 | 0;
  $9 = $9 | 0;
  $10 = $10 | 0;
  $11 = Math_fround($11);
  $12 = Math_fround($12);
  $13 = Math_fround($13);
  $14 = Math_fround($14);
  $15 = $15 | 0;
  var $16 = Math_fround(0), $17 = 0, $18 = Math_fround(0), $19 = Math_fround(0), $20 = Math_fround(0), $21 = Math_fround(0), $22 = 0, $23 = Math_fround(0), $24 = Math_fround(0), $25 = Math_fround(0), $26 = Math_fround(0), $27 = 0, $28 = Math_fround(0), $29 = Math_fround(0), $30 = 0, $31 = Math_fround(0), $32 = Math_fround(0), $33 = Math_fround(0), $34 = 0, $35 = Math_fround(0), $36 = Math_fround(0), $37 = Math_fround(0), $38 = Math_fround(0), $39 = Math_fround(0), $40 = Math_fround(0), $41 = Math_fround(0), $42 = Math_fround(0), $43 = Math_fround(0), $44 = Math_fround(0), $45 = 0, $46 = 0.0, $47 = 0, $48 = 0, $49 = Math_fround(0), $50 = Math_fround(0), $51 = Math_fround(0), $52 = Math_fround(0), $53 = Math_fround(0), $54 = Math_fround(0), $55 = Math_fround(0), $56 = 0, $57 = Math_fround(0), $58 = Math_fround(0), $59 = Math_fround(0), $60 = Math_fround(0), $61 = Math_fround(0), $62 = 0;
  $17 = -64;
  $22 = 1048576;
  while (1) {
   $34 = $17 + 1048768 | 0;
   $16 = Math_fround(HEAPF32[$22 >> 2] * $11);
   block1 : {
    if (Math_fround(Math_abs($16)) < Math_fround(2147483648.0)) {
     $27 = ~~$16;
     break block1;
    }
    $27 = -2147483648;
   }
   HEAP32[$34 >> 2] = $27;
   $34 = $17 + 1048832 | 0;
   $16 = Math_fround(HEAPF32[$22 + 4 >> 2] * $11);
   block3 : {
    if (Math_fround(Math_abs($16)) < Math_fround(2147483648.0)) {
     $27 = ~~$16;
     break block3;
    }
    $27 = -2147483648;
   }
   HEAP32[$34 >> 2] = $27;
   $22 = $22 + 8 | 0;
   $17 = $17 + 4 | 0;
   if ($17) {
    continue
   }
   break;
  };
  if (($1 | 0) > 0) {
   $38 = Math_fround(Math_fround(1.0) / $12);
   $36 = Math_fround(Math_fround($10 | 0) * Math_fround(.5));
   $37 = Math_fround(Math_fround($9 | 0) * Math_fround(.5));
   while (1) {
    $17 = $0_1 + $30 | 0;
    $18 = HEAPF32[$17 + 20 >> 2];
    $23 = HEAPF32[$17 + 16 >> 2];
    $21 = HEAPF32[$17 + 12 >> 2];
    $43 = HEAPF32[$17 + 24 >> 2];
    $39 = HEAPF32[$5 + 48 >> 2];
    $44 = HEAPF32[$5 + 52 >> 2];
    $20 = HEAPF32[$5 + 32 >> 2];
    $29 = HEAPF32[$5 + 16 >> 2];
    $31 = HEAPF32[$5 >> 2];
    $26 = HEAPF32[$5 + 36 >> 2];
    $24 = HEAPF32[$5 + 20 >> 2];
    $28 = HEAPF32[$5 + 4 >> 2];
    $22 = $6 + $30 | 0;
    $40 = HEAPF32[$5 + 24 >> 2];
    $19 = HEAPF32[$17 + 4 >> 2];
    $41 = HEAPF32[$5 + 8 >> 2];
    $35 = HEAPF32[$17 >> 2];
    $42 = HEAPF32[$5 + 40 >> 2];
    $32 = HEAPF32[$17 + 8 >> 2];
    $33 = Math_fround(Math_fround(Math_fround(Math_fround($40 * $19) + Math_fround($41 * $35)) + Math_fround($42 * $32)) + HEAPF32[$5 + 56 >> 2]);
    $16 = Math_fround(Math_fround(1.0) / Math_fround(Math_fround(1.0) - Math_fround($33 * $38)));
    HEAPF32[$22 + 28 >> 2] = $16 * HEAPF32[$17 + 28 >> 2];
    HEAPF32[$22 + 24 >> 2] = $16 * $43;
    HEAPF32[$22 + 20 >> 2] = $16 * Math_fround(Math_fround(Math_fround($40 * $23) + Math_fround($41 * $21)) + Math_fround($42 * $18));
    HEAPF32[$22 + 16 >> 2] = $16 * Math_fround(Math_fround(Math_fround($24 * $23) + Math_fround($28 * $21)) + Math_fround($26 * $18));
    HEAPF32[$22 + 12 >> 2] = $16 * Math_fround(Math_fround(Math_fround($29 * $23) + Math_fround($31 * $21)) + Math_fround($20 * $18));
    HEAPF32[$22 + 8 >> 2] = $16 * $33;
    HEAPF32[$22 + 4 >> 2] = $36 + Math_fround(Math_fround($14 - Math_fround($16 * Math_fround($44 + Math_fround(Math_fround(Math_fround($24 * $19) + Math_fround($28 * $35)) + Math_fround($26 * $32))))) * $11);
    HEAPF32[$22 >> 2] = Math_fround(Math_fround(Math_fround($16 * Math_fround($39 + Math_fround(Math_fround(Math_fround($29 * $19) + Math_fround($31 * $35)) + Math_fround($20 * $32)))) - $13) * $11) + $37;
    $30 = $30 + 32 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  $0_1 = Math_imul($9, $10);
  block5 : {
   if (($0_1 | 0) <= 0) {
    break block5
   }
   $17 = $0_1 & 3;
   $22 = 0;
   if ($0_1 >>> 0 >= 4) {
    $0_1 = $0_1 & 2147483644;
    $5 = $7;
    while (1) {
     HEAP32[$5 >> 2] = -998637568;
     HEAP32[$5 + 108 >> 2] = -1;
     $1 = $5 + 80 | 0;
     HEAP32[$1 >> 2] = -1;
     HEAP32[$1 + 4 >> 2] = -998637568;
     $1 = $5 + 52 | 0;
     HEAP32[$1 >> 2] = -1;
     HEAP32[$1 + 4 >> 2] = -998637568;
     $1 = $5 + 24 | 0;
     HEAP32[$1 >> 2] = -1;
     HEAP32[$1 + 4 >> 2] = -998637568;
     $5 = $5 + 112 | 0;
     $22 = $22 + 4 | 0;
     if (($0_1 | 0) != ($22 | 0)) {
      continue
     }
     break;
    };
   }
   if (!$17) {
    break block5
   }
   $5 = Math_imul($22, 28) + $7 | 0;
   while (1) {
    HEAP32[$5 >> 2] = -998637568;
    HEAP32[$5 + 24 >> 2] = -1;
    $5 = $5 + 28 | 0;
    $17 = $17 - 1 | 0;
    if ($17) {
     continue
    }
    break;
   };
  }
  if (($3 | 0) > 0) {
   $47 = Math_imul($9, 28);
   $19 = Math_fround($10 - 1 | 0);
   $35 = Math_fround($9 - 1 | 0);
   while (1) {
    $22 = ($45 << 4) + $2 | 0;
    $0_1 = (HEAP32[$22 + 8 >> 2] << 5) + $6 | 0;
    $18 = HEAPF32[$0_1 + 4 >> 2];
    $1 = (HEAP32[$22 >> 2] << 5) + $6 | 0;
    $13 = HEAPF32[$1 + 4 >> 2];
    $20 = Math_fround($18 - $13);
    $17 = (HEAP32[$22 + 4 >> 2] << 5) + $6 | 0;
    $23 = HEAPF32[$17 >> 2];
    $14 = HEAPF32[$1 >> 2];
    $24 = Math_fround($23 - $14);
    $31 = HEAPF32[$0_1 >> 2];
    $28 = Math_fround($31 - $14);
    $21 = HEAPF32[$17 + 4 >> 2];
    $29 = Math_fround($21 - $13);
    $16 = Math_fround(Math_fround($20 * $24) - Math_fround($28 * $29));
    block8 : {
     if ($16 >= Math_fround(-1.9999999949504854e-06)) {
      break block8
     }
     $26 = Math_fround(Math_min(Math_fround(Math_max($13, Math_fround(Math_max($18, $21)))), $19));
     block10 : {
      if (Math_fround(Math_abs($26)) < Math_fround(2147483648.0)) {
       $34 = ~~$26;
       break block10;
      }
      $34 = -2147483648;
     }
     $18 = Math_fround(Math_max(Math_fround(Math_min($13, Math_fround(Math_min($18, $21)))), Math_fround(0.0)));
     block12 : {
      if (Math_fround(Math_abs($18)) < Math_fround(2147483648.0)) {
       $5 = ~~$18;
       break block12;
      }
      $5 = -2147483648;
     }
     $30 = ($34 | 0) < ($5 | 0);
     $18 = Math_fround(Math_max(Math_fround(Math_min($14, Math_fround(Math_min($23, $31)))), Math_fround(0.0)));
     block14 : {
      if (Math_fround(Math_abs($18)) < Math_fround(2147483648.0)) {
       $27 = ~~$18;
       break block14;
      }
      $27 = -2147483648;
     }
     if ($30) {
      break block8
     }
     $48 = HEAP32[$22 + 12 >> 2];
     $32 = HEAPF32[$0_1 + 28 >> 2];
     $38 = HEAPF32[$0_1 + 24 >> 2];
     $36 = HEAPF32[$0_1 + 20 >> 2];
     $37 = HEAPF32[$0_1 + 16 >> 2];
     $43 = HEAPF32[$0_1 + 12 >> 2];
     $39 = HEAPF32[$0_1 + 8 >> 2];
     $44 = HEAPF32[$17 + 28 >> 2];
     $40 = HEAPF32[$17 + 24 >> 2];
     $41 = HEAPF32[$17 + 20 >> 2];
     $42 = HEAPF32[$17 + 16 >> 2];
     $33 = HEAPF32[$17 + 12 >> 2];
     $49 = HEAPF32[$17 + 8 >> 2];
     $50 = HEAPF32[$1 + 28 >> 2];
     $51 = HEAPF32[$1 + 24 >> 2];
     $52 = HEAPF32[$1 + 20 >> 2];
     $53 = HEAPF32[$1 + 16 >> 2];
     $54 = HEAPF32[$1 + 12 >> 2];
     $55 = HEAPF32[$1 + 8 >> 2];
     $0_1 = Math_imul($5, $47);
     $18 = Math_fround(Math_fround(1.0) / $16);
     $21 = Math_fround($20 / $16);
     $20 = Math_fround(Math_fround(-$29) / $16);
     $29 = Math_fround($21 + $20);
     $16 = Math_fround(Math_fround(Math_fround(.5) - $14) + Math_fround($27 | 0));
     $14 = Math_fround(Math_min(Math_fround(Math_max($14, Math_fround(Math_max($23, $31)))), $35));
     block16 : {
      if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
       $22 = ~~$14;
       break block16;
      }
      $22 = -2147483648;
     }
     $56 = $27 - 1 | 0;
     $31 = Math_fround(Math_fround(1.0) / $20);
     $26 = Math_fround(Math_fround(1.0) / $21);
     $57 = Math_fround(Math_fround(.5) - $13);
     $30 = $0_1 + $7 | 0;
     $58 = Math_fround($24 * $18);
     $59 = Math_fround($28 * $18);
     $24 = Math_fround(Math_fround(1.0) / $29);
     $60 = Math_fround($16 * $20);
     $61 = Math_fround($16 * $21);
     $0_1 = $22 - $27 | 0;
     $14 = Math_fround($0_1 | 0);
     $62 = ($0_1 | 0) < 13;
     while (1) {
      $1 = $5;
      $13 = Math_fround($57 + Math_fround($1 | 0));
      $16 = Math_fround(Math_fround($58 * $13) + $60);
      $23 = Math_fround($61 - Math_fround($59 * $13));
      $5 = 0;
      block26 : {
       block18 : {
        if ($62) {
         $17 = $0_1;
         break block18;
        }
        $13 = Math_fround(-$23);
        block20 : {
         if (!($21 <= Math_fround(0.0))) {
          $18 = Math_fround(Math_max(Math_fround($26 * $13), Math_fround(0.0)));
          $25 = $14;
          break block20;
         }
         $18 = Math_fround(0.0);
         $25 = $14;
         if ($21 >= Math_fround(0.0)) {
          break block20
         }
         $25 = Math_fround(Math_min(Math_fround($26 * $13), $14));
        }
        $13 = $25;
        $28 = Math_fround(-$16);
        block23 : {
         if (!($20 <= Math_fround(0.0))) {
          $18 = Math_fround(Math_max(Math_fround($31 * $28), $18));
          break block23;
         }
         if ($20 >= Math_fround(0.0)) {
          break block23
         }
         $13 = Math_fround(Math_min(Math_fround($31 * $28), $13));
        }
        block25 : {
         if (!($29 <= Math_fround(0.0))) {
          $13 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(1.0) - Math_fround($16 + $23)) * $24), $13));
          break block25;
         }
         if ($29 >= Math_fround(0.0)) {
          break block25
         }
         $18 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround(1.0) - Math_fround($16 + $23)) * $24), $18));
        }
        if (Math_fround($13 + Math_fround(1.0000000474974513e-03)) < $18) {
         break block26
        }
        $28 = Math_fround(Math_trunc($18));
        $13 = Math_fround(Math_min(Math_fround($13 + Math_fround(.05000000074505806)), $14));
        block28 : {
         if (Math_fround(Math_abs($13)) < Math_fround(2147483648.0)) {
          $17 = ~~$13;
          break block28;
         }
         $17 = -2147483648;
        }
        $13 = Math_fround($20 * $28);
        $28 = Math_fround($21 * $28);
        if (Math_fround(Math_abs($18)) < Math_fround(2147483648.0)) {
         $5 = ~~$18
        } else {
         $5 = -2147483648
        }
        $16 = Math_fround($13 + $16);
        $23 = Math_fround($28 + $23);
       }
       if (($5 | 0) > ($17 | 0)) {
        break block26
       }
       $22 = $5 + $56 | 0;
       $5 = $5 + $27 | 0;
       $17 = $17 + $27 | 0;
       $22 = $22 - (($5 | 0) > ($17 | 0) ? $5 : $17) | 0;
       $5 = Math_imul($5, 28);
       while (1) {
        block31 : {
         if ($23 < Math_fround(-9.999999747378752e-06)) {
          break block31
         }
         if ($16 < Math_fround(-9.999999747378752e-06)) {
          break block31
         }
         $13 = Math_fround(Math_fround(1.0) - Math_fround($23 + $16));
         if ($13 < Math_fround(-9.999999747378752e-06)) {
          break block31
         }
         $18 = Math_fround(Math_fround(Math_fround($16 * $39) + Math_fround($23 * $49)) + Math_fround($13 * $55));
         $17 = $5 + $30 | 0;
         if ($18 <= HEAPF32[$17 >> 2]) {
          break block31
         }
         HEAPF32[$17 >> 2] = $18;
         HEAP32[$17 + 24 >> 2] = $48;
         HEAPF32[$17 + 12 >> 2] = Math_fround(Math_fround($16 * $36) + Math_fround($23 * $41)) + Math_fround($13 * $52);
         HEAPF32[$17 + 8 >> 2] = Math_fround(Math_fround($16 * $37) + Math_fround($23 * $42)) + Math_fround($13 * $53);
         HEAPF32[$17 + 4 >> 2] = Math_fround(Math_fround($16 * $43) + Math_fround($23 * $33)) + Math_fround($13 * $54);
         $18 = Math_fround($12 / Math_fround($18 + $12));
         HEAPF32[$17 + 20 >> 2] = $18 * Math_fround(Math_fround(Math_fround($16 * $32) + Math_fround($23 * $44)) + Math_fround($13 * $50));
         HEAPF32[$17 + 16 >> 2] = $18 * Math_fround(Math_fround(Math_fround($16 * $38) + Math_fround($23 * $40)) + Math_fround($13 * $51));
        }
        $5 = $5 + 28 | 0;
        $16 = Math_fround($16 + $20);
        $23 = Math_fround($23 + $21);
        $22 = $22 + 1 | 0;
        if ($22) {
         continue
        }
        break;
       };
      }
      $30 = $30 + $47 | 0;
      $5 = $1 + 1 | 0;
      if (($1 | 0) != ($34 | 0)) {
       continue
      }
      break;
     };
    }
    $45 = $45 + 1 | 0;
    if (($45 | 0) != ($3 | 0)) {
     continue
    }
    break;
   };
  }
  if (($10 | 0) > 0) {
   $43 = $15 ? Math_fround(.12999999523162842) : Math_fround(.1850000023841858);
   $45 = $15 ? 16 : 4;
   $39 = Math_fround(Math_fround(1.0) / $12);
   $38 = Math_fround($39 * Math_fround(.8399999737739563));
   $36 = Math_fround(Math_fround(1.0) / $11);
   $44 = Math_fround($36 * Math_fround(1.399999976158142));
   $40 = Math_fround(Math_fround($10 | 0) * Math_fround(.5));
   $41 = Math_fround(Math_fround($9 | 0) * Math_fround(.5));
   $34 = ($9 | 0) <= 0;
   $3 = 0;
   $6 = 0;
   while (1) {
    if (!$34) {
     $37 = Math_fround(Math_fround($40 - Math_fround($6 | 0)) * $36);
     $42 = Math_fround($37 * $38);
     $0_1 = 0;
     while (1) {
      $48 = ($3 << 2) + $8 | 0;
      $2 = Math_imul($3, 28) + $7 | 0;
      $1 = HEAP32[$2 + 24 >> 2];
      if (($1 | 0) >= 0) {
       $26 = HEAPF32[$2 + 20 >> 2];
       $24 = HEAPF32[$2 + 16 >> 2];
       $5 = Math_imul($3, 2773) + 3324067 | 0;
       $5 = Math_imul($5 >>> 16 ^ $5, 2146121005);
       $5 = Math_imul($5 >>> 15 ^ $5, -2073254261);
       $16 = Math_fround(($5 >>> 16 ^ $5) >>> 0);
       $29 = Math_fround(1.0);
       $12 = HEAPF32[$2 + 12 >> 2];
       $13 = HEAPF32[$2 + 8 >> 2];
       $14 = HEAPF32[$2 + 4 >> 2];
       $11 = Math_fround(Math_fround(1.0) / Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround(Math_fround($12 * $12) + Math_fround(1.0000000116860974e-07)) + Math_fround($13 * $13)) + Math_fround($14 * $14)))));
       $1 = Math_imul($1, 36) + $4 | 0;
       $18 = HEAPF32[$1 + 20 >> 2];
       block36 : {
        if (Math_fround(Math_abs($18)) < Math_fround(2147483648.0)) {
         $27 = ~~$18;
         break block36;
        }
        $27 = -2147483648;
       }
       $20 = Math_fround($16 * Math_fround(2.3283064365386963e-10));
       $35 = Math_fround($11 * $12);
       $23 = Math_fround($11 * $13);
       $21 = Math_fround($11 * $14);
       $47 = HEAP32[$1 + 32 >> 2];
       $15 = HEAP32[$1 + 28 >> 2];
       $22 = HEAP32[$1 + 24 >> 2];
       $28 = HEAPF32[$1 + 16 >> 2];
       $31 = HEAPF32[$1 + 12 >> 2];
       $13 = HEAPF32[$1 + 8 >> 2];
       $12 = HEAPF32[$1 + 4 >> 2];
       $11 = HEAPF32[$1 >> 2];
       if (($27 | 0) != 3) {
        $29 = Math_fround($35 * Math_fround(1.399999976158142));
        $18 = Math_fround(0.0);
        $5 = 0;
        $17 = 0;
        while (1) {
         $46 = .48;
         block38 : {
          if ($17 >>> 0 < 4) {
           break block38
          }
          $46 = 1.5;
          if ($17 >>> 0 < 8) {
           break block38
          }
          $46 = $17 >>> 0 < 12 ? 3.5 : 8.1;
         }
         $30 = HEAP32[$5 + 1048704 >> 2];
         block39 : {
          if ($30 + $0_1 >>> 0 >= $9 >>> 0) {
           break block39
          }
          $1 = HEAP32[$5 + 1048768 >> 2];
          if ($1 + $6 >>> 0 >= $10 >>> 0) {
           break block39
          }
          $14 = Math_fround(HEAPF32[($2 + Math_imul($30, 28) | 0) + Math_imul(Math_imul($1, $9), 28) >> 2] - HEAPF32[$2 >> 2]);
          if ($14 < Math_fround(-16.0)) {
           break block39
          }
          if ($14 > Math_fround(35.0)) {
           break block39
          }
          $19 = Math_fround($46);
          $16 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround(Math_fround($29 * $14) + Math_fround(Math_fround(Math_fround($21 * Math_fround($30 | 0)) - Math_fround($23 * Math_fround($1 | 0))) * $44)) / $19) + Math_fround(-.12600000202655792)), Math_fround(1.0))), Math_fround(0.0)));
          $18 = Math_fround(Math_fround(Math_fround(Math_fround($16 * $16) * Math_fround(Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(1.0) - Math_fround(Math_fround(Math_abs($14)) / Math_fround(Math_max(Math_fround($19 * Math_fround(5.0)), Math_fround(4.199999809265137))))), Math_fround(1.0))), Math_fround(0.0))) * (($1 | 0) < 0 ? Math_fround(1.2300000190734863) : Math_fround(.8399999737739563)))) * Math_fround(Math_fround(3.0) - Math_fround($16 + $16))) + $18);
         }
         $5 = $5 + 4 | 0;
         $17 = $17 + 1 | 0;
         if (($45 | 0) != ($17 | 0)) {
          continue
         }
         break;
        };
        $29 = Math_fround(Math_max(Math_fround(Math_fround(1.0) - Math_fround($18 * $43)), Math_fround(.23000000417232513)));
       }
       $19 = Math_fround($20 + Math_fround(-.5));
       if ($22) {
        $16 = Math_fround(Math_fround(Math_fround($47 | 0) + Math_fround(-1.0010000467300415)) * Math_fround(Math_max(Math_fround(Math_min($26, Math_fround(1.0))), Math_fround(0.0))));
        block42 : {
         if (Math_fround(Math_abs($16)) < Math_fround(2147483648.0)) {
          $1 = ~~$16;
          break block42;
         }
         $1 = -2147483648;
        }
        $1 = Math_imul($1, $15);
        $14 = Math_fround(Math_fround(Math_fround($15 | 0) + Math_fround(-1.0010000467300415)) * Math_fround(Math_max(Math_fround(Math_min($24, Math_fround(1.0))), Math_fround(0.0))));
        block44 : {
         if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
          $2 = ~~$14;
          break block44;
         }
         $2 = -2147483648;
        }
        $1 = $22 + ($2 + $1 << 2) | 0;
        $2 = HEAPU8[$1 + 2 | 0];
        $14 = Math_fround($14 - Math_fround(Math_trunc($14)));
        $20 = Math_fround(Math_fround($14 * Math_fround(HEAPU8[$1 + 6 | 0] - $2 | 0)) + Math_fround($2 >>> 0));
        $2 = $15 << 2;
        $15 = $2 + ($1 + 2 | 0) | 0;
        $5 = HEAPU8[$15 | 0];
        $17 = $2 + ($1 + 3 | 0) | 0;
        $22 = HEAPU8[$17 | 0];
        $30 = HEAPU8[$1 + 3 | 0];
        $18 = Math_fround(Math_fround($14 * Math_fround(HEAPU8[$1 + 7 | 0] - $30 | 0)) + Math_fround($30 >>> 0));
        $16 = Math_fround($16 - Math_fround(Math_trunc($16)));
        $18 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($22 >>> 0) - $18) + Math_fround($14 * Math_fround(HEAPU8[$17 + 4 | 0] - $22 | 0))) * $16) + $18) * Math_fround(.003921568859368563));
        $13 = Math_fround(Math_fround(Math_fround(Math_fround($20 - $13) + Math_fround(Math_fround(Math_fround(Math_fround($5 >>> 0) - $20) + Math_fround($14 * Math_fround(HEAPU8[$15 + 4 | 0] - $5 | 0))) * $16)) * $18) + $13);
        $5 = HEAPU8[$1 + 1 | 0];
        $20 = Math_fround(Math_fround($14 * Math_fround(HEAPU8[$1 + 5 | 0] - $5 | 0)) + Math_fround($5 >>> 0));
        $5 = $2 + ($1 + 1 | 0) | 0;
        $15 = HEAPU8[$5 | 0];
        $12 = Math_fround(Math_fround(Math_fround(Math_fround($20 - $12) + Math_fround(Math_fround(Math_fround(Math_fround($15 >>> 0) - $20) + Math_fround($14 * Math_fround(HEAPU8[$5 + 4 | 0] - $15 | 0))) * $16)) * $18) + $12);
        $5 = HEAPU8[$1 | 0];
        $20 = Math_fround(Math_fround($14 * Math_fround(HEAPU8[$1 + 4 | 0] - $5 | 0)) + Math_fround($5 >>> 0));
        $1 = $1 + $2 | 0;
        $2 = HEAPU8[$1 | 0];
        $11 = Math_fround(Math_fround(Math_fround(Math_fround($20 - $11) + Math_fround(Math_fround(Math_fround(Math_fround($2 >>> 0) - $20) + Math_fround($14 * Math_fround(HEAPU8[$1 + 4 | 0] - $2 | 0))) * $16)) * $18) + $11);
       }
       $18 = Math_fround($28 * $19);
       block54 : {
        block49 : {
         block48 : {
          if (($27 & -2) == 4) {
           $1 = ($27 | 0) == 4;
           $16 = Math_fround($24 * ($1 ? Math_fround(53.0) : Math_fround(38.0)));
           $14 = Math_fround($26 * ($1 ? Math_fround(195.0) : Math_fround(15.0)));
           block47 : {
            if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
             $1 = ~~$14;
             break block47;
            }
            $1 = -2147483648;
           }
           $16 = Math_fround(Math_fround(Math_fround(($1 | 0) % 2 | 0) * Math_fround(.5)) + $16);
           $16 = Math_fround(Math_fround($16 - Math_fround(Math_trunc($16))) + Math_fround(-.5));
           $14 = Math_fround(Math_fround($14 - Math_fround(Math_trunc($14))) + Math_fround(-.5));
           $20 = Math_fround(Math_fround($16 * $16) + Math_fround($14 * $14));
           if (($27 | 0) != 4) {
            break block48
           }
           $18 = Math_fround(Math_fround(Math_fround(Math_fround($14 + Math_fround($16 * Math_fround(-.800000011920929))) * Math_fround(3.5)) + Math_fround(Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround($20 * Math_fround(-12.0)) + Math_fround(1.2599999904632568)), Math_fround(1.0))), Math_fround(0.0))) * Math_fround(-6.0))) + $18);
           break block49;
          }
          if (($27 | 0) != 3) {
           break block49
          }
          $13 = Math_fround(Math_min(Math_fround(Math_max($13, Math_fround(0.0))), Math_fround(255.0)));
          block51 : {
           if (Math_fround(Math_abs($13)) < Math_fround(2147483648.0)) {
            $1 = ~~$13;
            break block51;
           }
           $1 = -2147483648;
          }
          $1 = $1 << 16;
          $12 = Math_fround(Math_min(Math_fround(Math_max($12, Math_fround(0.0))), Math_fround(255.0)));
          block53 : {
           if (Math_fround(Math_abs($12)) < Math_fround(2147483648.0)) {
            $2 = ~~$12;
            break block53;
           }
           $2 = -2147483648;
          }
          $1 = $1 | $2 << 8;
          break block54;
         }
         $25 = $13;
         $13 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround($20 * Math_fround(10.0)) + Math_fround(-1.1699999570846558)), Math_fround(1.0))), Math_fround(0.0)));
         $16 = Math_fround(Math_fround(Math_fround(Math_fround($13 * $13) * Math_fround(.7799999713897705)) * Math_fround(Math_fround(3.0) - Math_fround($13 + $13))) + Math_fround(.2199999988079071));
         $13 = Math_fround($25 * $16);
         $12 = Math_fround($12 * $16);
         $11 = Math_fround($11 * $16);
         $18 = Math_fround(Math_fround($14 * Math_fround(10.0)) + $18);
        }
        $32 = Math_fround(Math_fround(Math_fround($0_1 | 0) - $41) * $36);
        $14 = Math_fround(Math_fround(1.0) - Math_fround(Math_max(Math_fround(Math_min(Math_fround($35 - Math_fround(Math_fround(Math_fround($21 * $32) + Math_fround($23 * $37)) * $39)), Math_fround(1.0))), Math_fround(0.0))));
        $28 = Math_fround($14 * $14);
        $16 = Math_fround($21 + Math_fround($32 * $38));
        $14 = Math_fround(Math_fround($16 * Math_fround(11.0)) + Math_fround(-10.614999771118164));
        $25 = Math_fround(Math_fround($14 * $14) + Math_fround(1.0));
        $14 = Math_fround($23 + $42);
        $20 = Math_fround(Math_fround($14 * Math_fround(2.3499999046325684)) + Math_fround(-.4934999644756317));
        $20 = Math_fround($25 + Math_fround($20 * $20));
        $20 = Math_fround(Math_fround(Math_fround(Math_fround(Math_max(Math_fround(Math_min(Math_fround($21 + Math_fround(.30000001192092896)), Math_fround(1.0))), Math_fround(0.0))) * Math_fround(71.0)) * $28) + Math_fround(Math_fround(127.0) / Math_fround($20 * $20)));
        $19 = Math_fround(Math_fround($16 * Math_fround(10.0)) + Math_fround(8.0));
        $25 = Math_fround(Math_fround($19 * $19) + Math_fround(1.0));
        $19 = Math_fround(Math_fround($14 * Math_fround(1.600000023841858)) + Math_fround(-.09600000083446503));
        $19 = Math_fround($25 + Math_fround($19 * $19));
        $25 = Math_fround(Math_fround(Math_fround(189.0) / Math_fround($19 * $19)) + Math_fround(.949999988079071));
        $19 = Math_fround(Math_fround($16 * Math_fround(3.0)) + Math_fround(1.8300000429153442));
        $33 = Math_fround(Math_fround($19 * $19) + Math_fround(1.0));
        $19 = Math_fround(Math_fround($14 * Math_fround(3.700000047683716)) + Math_fround(-1.406000018119812));
        $19 = Math_fround($33 + Math_fround($19 * $19));
        $25 = Math_fround($25 + Math_fround(Math_fround(140.0) / Math_fround($19 * $19)));
        $19 = Math_fround(Math_fround($16 * Math_fround(1.399999976158142)) + Math_fround(.2800000011920929));
        $33 = Math_fround(Math_fround($19 * $19) + Math_fround(1.0));
        $19 = Math_fround(Math_fround($14 * Math_fround(8.0)) + Math_fround(-6.800000190734863));
        $19 = Math_fround($33 + Math_fround($19 * $19));
        $25 = Math_fround($25 + Math_fround(Math_fround(183.0) / Math_fround($19 * $19)));
        $33 = Math_fround($16 * Math_fround(4.0));
        $19 = Math_fround($33 + Math_fround(-1.9600000381469727));
        $49 = Math_fround(Math_fround($19 * $19) + Math_fround(1.0));
        $19 = Math_fround(Math_fround($14 * Math_fround(6.0)) + Math_fround(-3.179999828338623));
        $19 = Math_fround($49 + Math_fround($19 * $19));
        $19 = Math_fround(Math_fround($25 + Math_fround(Math_fround(36.0) / Math_fround($19 * $19))) + Math_fround($28 * Math_fround(Math_fround(Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround($23 * Math_fround(.699999988079071)) - $21), Math_fround(1.0))), Math_fround(0.0))) * Math_fround(131.0)) + Math_fround(135.0))));
        block58 : {
         block57 : {
          switch ($27 - 1 | 0) {
          case 1:
           $23 = Math_fround(Math_fround($29 * Math_fround(.18000000715255737)) + Math_fround(.8199999928474426));
           $19 = Math_fround($12 * $23);
           $12 = Math_fround($26 + Math_fround(-.5));
           $25 = Math_fround($12 * $12);
           $12 = Math_fround($24 + Math_fround(-.5));
           $12 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround($25 + Math_fround($12 * $12)) * Math_fround(-24.0)) + Math_fround(6.0239996910095215)), Math_fround(1.0))), Math_fround(0.0)));
           $21 = Math_fround($33 + Math_fround(-1.0800000429153442));
           $25 = Math_fround(Math_fround($21 * $21) + Math_fround(1.0));
           $21 = Math_fround(Math_fround($14 * Math_fround(9.0)) + Math_fround(4.049999713897705));
           $21 = Math_fround($25 + Math_fround($21 * $21));
           $21 = Math_fround($12 / Math_fround($21 * $21));
           $26 = Math_fround(Math_fround($16 * Math_fround(3.0999999046325684)) + Math_fround(1.4569998979568481));
           $25 = Math_fround(Math_fround($26 * $26) + Math_fround(1.0));
           $26 = Math_fround(Math_fround($14 * Math_fround(4.699999809265137)) + Math_fround(-2.2089998722076416));
           $26 = Math_fround($25 + Math_fround($26 * $26));
           $26 = Math_fround($12 / Math_fround($26 * $26));
           $24 = Math_fround(Math_fround($16 * Math_fround(12.0)) + Math_fround(7.559999942779541));
           $25 = Math_fround(Math_fround($24 * $24) + Math_fround(1.0));
           $24 = Math_fround(Math_fround($14 * Math_fround(13.0)) + Math_fround(-5.71999979019165));
           $24 = Math_fround($25 + Math_fround($24 * $24));
           $25 = Math_fround(Math_fround($12 * Math_fround(130.0)) / Math_fround($24 * $24));
           $24 = Math_fround(Math_fround($16 * Math_fround(30.0)) + Math_fround(4.799999713897705));
           $32 = Math_fround(Math_fround($24 * $24) + Math_fround(1.0));
           $24 = Math_fround(Math_fround($14 * Math_fround(30.0)) + Math_fround(-5.699999809265137));
           $24 = Math_fround($32 + Math_fround($24 * $24));
           $24 = Math_fround($25 + Math_fround(Math_fround($12 * Math_fround(72.0)) / Math_fround($24 * $24)));
           $25 = $12;
           $12 = Math_fround(Math_fround($16 * Math_fround(9.0)) + Math_fround(6.389999866485596));
           $16 = Math_fround(Math_fround($12 * $12) + Math_fround(1.0));
           $12 = Math_fround(Math_fround($14 * Math_fround(2.799999952316284)) + Math_fround(-.5040000081062317));
           $12 = Math_fround($16 + Math_fround($12 * $12));
           $14 = Math_fround($25 / Math_fround($12 * $12));
           $12 = Math_fround($24 + Math_fround($14 * Math_fround(72.0)));
           $16 = Math_fround($19 + Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($21 * Math_fround(34.0)) + Math_fround($26 * Math_fround(88.0))) + Math_fround($28 * Math_fround(40.0))) + $12) + Math_fround($20 * Math_fround(.2199999988079071))) * $31));
           $13 = Math_fround(Math_fround($13 * $23) + Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($21 * Math_fround(138.0)) + Math_fround($26 * Math_fround(128.0))) + Math_fround($28 * Math_fround(56.0))) + Math_fround($14 * Math_fround(58.0))) + $12) + Math_fround($20 * Math_fround(.5099999904632568))) * $31));
           $11 = Math_fround(Math_fround($11 * $23) + Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($21 * Math_fround(68.0)) + Math_fround($26 * Math_fround(38.0))) + Math_fround($28 * Math_fround(26.0))) + $12) + Math_fround($20 * Math_fround(.27000001072883606))) * $31));
           break block58;
          case 0:
           $14 = Math_fround($12 * Math_fround(.9800000190734863));
           $12 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround(Math_fround($24 * Math_fround(-1.6399999856948853)) + Math_fround($32 * Math_fround(-.004000000189989805))) + Math_fround($26 * Math_fround(-1.2999999523162842))) + Math_fround(.800000011920929)), Math_fround(1.0))), Math_fround(0.0)));
           $12 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($12 * $12) * Math_fround(14.0)) * Math_fround(Math_fround(3.0) - Math_fround($12 + $12))) + Math_fround(3.0)) + Math_fround($20 * Math_fround(.30000001192092896))) + Math_fround($19 * Math_fround(.4000000059604645))) * $31);
           $16 = Math_fround($14 + $12);
           $13 = Math_fround($13 + Math_fround($12 * Math_fround(1.2000000476837158)));
           $11 = Math_fround(Math_fround($11 * Math_fround(.9700000286102295)) + Math_fround($12 * Math_fround(.8999999761581421)));
           break block58;
          default:
           break block57;
          };
         }
         $14 = Math_fround($29 * Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($37 + Math_fround($32 * Math_fround(-.4399999976158142))) * Math_fround(.002560000168159604)) + Math_fround(.4000000059604645)) + Math_fround($23 * Math_fround(.10999999940395355))) + Math_fround(Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround(Math_fround($21 * Math_fround(-.6800000071525574)) + Math_fround(.2199999988079071)) + Math_fround($35 * Math_fround(.4099999964237213))) + Math_fround($23 * Math_fround(.5699999928474426))), Math_fround(1.0))), Math_fround(0.0))) * Math_fround(.6600000262260437))));
         $23 = Math_fround($29 * $31);
         $21 = ($27 | 0) == 4 ? Math_fround($20 * Math_fround(1.1200000047683716)) : $20;
         $13 = Math_fround(Math_fround($13 * $14) + Math_fround($23 * Math_fround(Math_fround($19 * Math_fround(1.090000033378601)) + Math_fround($21 * Math_fround(.8999999761581421)))));
         $16 = Math_fround(Math_fround($12 * $14) + Math_fround($23 * Math_fround(Math_fround($19 * Math_fround(.9800000190734863)) + Math_fround($21 * Math_fround(.9200000166893005)))));
         $11 = Math_fround(Math_fround($11 * $14) + Math_fround($23 * Math_fround(Math_fround($19 * Math_fround(.9100000262260437)) + Math_fround($21 * Math_fround(1.0299999713897705)))));
        }
        $12 = Math_fround($18 * Math_fround($29 + Math_fround(.03999999910593033)));
        $13 = Math_fround(Math_min(Math_fround(Math_max(Math_fround($13 + $12), Math_fround(0.0))), Math_fround(255.0)));
        block60 : {
         if (Math_fround(Math_abs($13)) < Math_fround(2147483648.0)) {
          $1 = ~~$13;
          break block60;
         }
         $1 = -2147483648;
        }
        $1 = $1 << 16;
        $11 = Math_fround($11 + $12);
        $13 = Math_fround(Math_min(Math_fround(Math_max(Math_fround($16 + $12), Math_fround(0.0))), Math_fround(255.0)));
        block62 : {
         if (Math_fround(Math_abs($13)) < Math_fround(2147483648.0)) {
          $2 = ~~$13;
          break block62;
         }
         $2 = -2147483648;
        }
        $1 = $1 | $2 << 8;
       }
       $11 = Math_fround(Math_min(Math_fround(Math_max($11, Math_fround(0.0))), Math_fround(255.0)));
       block64 : {
        if (Math_fround(Math_abs($11)) < Math_fround(2147483648.0)) {
         $2 = ~~$11;
         break block64;
        }
        $2 = -2147483648;
       }
       $1 = $1 | $2 | -16777216;
      } else {
       $1 = 0
      }
      HEAP32[$48 >> 2] = $1;
      $3 = $3 + 1 | 0;
      $0_1 = $0_1 + 1 | 0;
      if (($9 | 0) != ($0_1 | 0)) {
       continue
      }
      break;
     };
    }
    $6 = $6 + 1 | 0;
    if (($6 | 0) != ($10 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 bufferView = HEAPU8;
 initActiveSegments(imports);
 function __wasm_memory_size() {
  return buffer.byteLength / 65536 | 0;
 }
 
 function __wasm_memory_grow(pagesToAdd) {
  pagesToAdd = pagesToAdd | 0;
  var oldPages = __wasm_memory_size() | 0;
  var newPages = oldPages + pagesToAdd | 0;
  if ((oldPages < newPages) && (newPages < 65536)) {
   var newBuffer = new ArrayBuffer(Math_imul(newPages, 65536));
   var newHEAP8 = new Int8Array(newBuffer);
   newHEAP8.set(HEAP8);
   HEAP8 = new Int8Array(newBuffer);
   HEAP16 = new Int16Array(newBuffer);
   HEAP32 = new Int32Array(newBuffer);
   HEAPU8 = new Uint8Array(newBuffer);
   HEAPU16 = new Uint16Array(newBuffer);
   HEAPU32 = new Uint32Array(newBuffer);
   HEAPF32 = new Float32Array(newBuffer);
   HEAPF64 = new Float64Array(newBuffer);
   buffer = newBuffer;
   bufferView = HEAPU8;
  }
  return oldPages;
 }
 
 return {
  "memory": Object.create(Object.prototype, {
   "grow": {
    "value": __wasm_memory_grow
   }, 
   "buffer": {
    "get": function () {
     return buffer;
    }
    
   }
  }), 
  "render": $0, 
  "__heap_base": {
   get value() {
    return global$1;
   }, 
   set value(_global$1) {
    global$1 = _global$1;
   }
  }
 };
}

var retasmFunc = asmFunc({
});
export var memory = retasmFunc.memory;
export var render = retasmFunc.render;
export var __heap_base = retasmFunc.__heap_base;
