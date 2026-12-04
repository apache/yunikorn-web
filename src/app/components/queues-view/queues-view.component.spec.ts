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

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { QueueRackComponent } from '@app/components/queue-rack/queue-rack.component';
import { QueueInfo } from '@app/models/queue-info.model';
import { SchedulerService } from '@app/services/scheduler/scheduler.service';
import { MockNgxSpinnerService, MockSchedulerService } from '@app/testing/mocks';
import { MockComponent } from 'ng-mocks';
import { NgxSpinnerService } from 'ngx-spinner';

import { QueuesViewComponent } from './queues-view.component';

describe('QueuesViewComponent', () => {
  let component: QueuesViewComponent;
  let fixture: ComponentFixture<QueuesViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [QueuesViewComponent, MockComponent(QueueRackComponent)],
      imports: [
        NoopAnimationsModule,
        RouterTestingModule,
        MatDividerModule,
        MatSelectModule,
        MatSidenavModule,
      ],
      providers: [
        { provide: SchedulerService, useValue: MockSchedulerService },
        { provide: NgxSpinnerService, useValue: MockNgxSpinnerService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QueuesViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('toggleQueueChildrenView', () => {
    let root: QueueInfo;
    let queueA: QueueInfo;
    let queueB: QueueInfo;
    let childA1: QueueInfo;
    let childB1: QueueInfo;
    let grandChildA1: QueueInfo;

    const makeQueue = (name: string, parent: QueueInfo | null): QueueInfo => {
      const queue = new QueueInfo();
      queue.queueName = name;
      queue.parentQueue = parent;
      if (parent) {
        parent.children = [...(parent.children ?? []), queue];
      }
      return queue;
    };

    const expand = (queue: QueueInfo, nextLevel: string) => {
      // Mirror QueueRackComponent.toggleQueueChildren for the clicked rack.
      queue.parentQueue?.children?.forEach((sibling) => {
        if (sibling !== queue) {
          sibling.isExpanded = false;
        }
      });
      queue.isExpanded = !queue.isExpanded;
      component.toggleQueueChildrenView({ queueItem: queue, nextLevel });
    };

    beforeEach(() => {
      root = makeQueue('root', null);
      queueA = makeQueue('root.a', root);
      queueB = makeQueue('root.b', root);
      childA1 = makeQueue('root.a.a1', queueA);
      childB1 = makeQueue('root.b.b1', queueB);
      grandChildA1 = makeQueue('root.a.a1.x', childA1);
      component.rootQueue = root;
      component.queueList = { level_00: [root] };
    });

    it('should clear the deeper levels of a sibling when another parent is expanded', () => {
      expand(root, 'level_01');
      expand(queueA, 'level_02');
      expand(childA1, 'level_03');
      expect(component.queueList['level_03']).toEqual([grandChildA1]);

      expand(queueB, 'level_02');

      expect(component.queueList['level_02']).toEqual([childB1]);
      expect(component.queueList['level_03']).toBeNull();
      expect(queueA.isExpanded).toBe(false);
      expect(childA1.isExpanded).toBe(false);
    });

    it('should close the drawer when the selected queue is no longer visible', () => {
      expand(root, 'level_01');
      expand(queueA, 'level_02');
      childA1.isSelected = true;
      component.onQueueItemSelected(childA1);
      expect(component.selectedQueue).toBe(childA1);

      expand(queueB, 'level_02');

      expect(component.selectedQueue).toBeNull();
      expect(childA1.isSelected).toBe(false);
    });

    it('should keep the drawer open when the selected queue stays visible', () => {
      expand(root, 'level_01');
      queueA.isSelected = true;
      component.onQueueItemSelected(queueA);

      expand(queueB, 'level_02');

      expect(component.selectedQueue).toBe(queueA);
    });
  });
});
