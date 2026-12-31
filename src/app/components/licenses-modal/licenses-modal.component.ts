/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-licenses-modal',
  templateUrl: './licenses-modal.component.html',
  styleUrls: ['./licenses-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LicensesModalComponent {
  licenses = '';

  constructor(
    private dialogRef: MatDialogRef<LicensesModalComponent>,
    private httpClient: HttpClient
  ) {
    // Licenses file is generated during the production build and is available at /3rdpartylicenses.txt
    // The development build serves a placeholder file from src/dev instead, see angular.json
    this.httpClient.get('3rdpartylicenses.txt', { responseType: 'text' }).subscribe((data) => {
      if (data) this.licenses = data.replace(/\n/g, '<br/>');
      else this.licenses = 'No licenses found';
    });
  }

  close() {
    this.dialogRef.close();
  }
}
