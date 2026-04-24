/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import { useCallback, useMemo } from "react";
import { ExpressionPath, getDmnObjectByPath } from "../../boxedExpressions/boxedExpressionIndex";
import { DMN_LATEST__tBusinessKnowledgeModel, DMN_LATEST__tDecision } from "@kie-tools/dmn-marshaller";
import { Normalized } from "@kie-tools/dmn-marshaller/dist/normalization/normalize";
import { useDmnEditorStore, useDmnEditorStoreApi } from "../../store/StoreContext";
import { AllExpressionsWithoutTypes } from "../../dataTypes/DataTypeSpec";

export function useBoxedExpressionUpdater<T extends AllExpressionsWithoutTypes>(
  expressionPath: ExpressionPath[] | undefined
) {
  const dmnEditorStoreApi = useDmnEditorStoreApi();
  const activeDrgElementId = useDmnEditorStore((s) => s.boxedExpressionEditor.activeDrgElementId);

  const activeDrgElementIndex = useMemo(() => {
    if (!activeDrgElementId) {
      return -1;
    }

    return (dmnEditorStoreApi.getState().dmn.model.definitions.drgElement ?? []).findIndex(
      (drgElement) => drgElement["@_id"] === activeDrgElementId
    );
  }, [activeDrgElementId, dmnEditorStoreApi]);

  return useCallback(
    (consumer: (dmnObject: T) => void) => {
      dmnEditorStoreApi.setState((state) => {
        if (state.dmn.model.definitions.drgElement?.[activeDrgElementIndex]?.__$$element === "businessKnowledgeModel") {
          const dmnObject = getDmnObjectByPath(
            expressionPath ?? [],
            (
              state.dmn.model.definitions.drgElement?.[
                activeDrgElementIndex
              ] as Normalized<DMN_LATEST__tBusinessKnowledgeModel>
            )?.encapsulatedLogic
          );
          dmnObject && consumer(dmnObject as T);
        }
        if (state.dmn.model.definitions.drgElement?.[activeDrgElementIndex]?.__$$element === "decision") {
          const dmnObject = getDmnObjectByPath(
            expressionPath ?? [],
            (state.dmn.model.definitions.drgElement?.[activeDrgElementIndex] as Normalized<DMN_LATEST__tDecision>)
              ?.expression
          );
          dmnObject && consumer(dmnObject as T);
        }
      });
    },
    [activeDrgElementIndex, dmnEditorStoreApi, expressionPath]
  );
}
