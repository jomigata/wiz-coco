import { describe, expect, it } from 'vitest';
import { dialogueSceneDedupeKey } from './egoOkClientTherapyDialogueScene';
import {
  buildScenesForPracticeTopic,
  collectClientTherapyDialogueSceneTopics,
} from './egoOkClientTherapyTermPopups';
import {
  clientTherapyTopicMergeKey,
  mergeSimilarClientTherapyExamples,
} from './egoOkClientTherapyExampleMerge';
import { testClientTherapyPlaybook } from './egoOkSelfHelpTherapyRecommended';

describe('mergeSimilarClientTherapyExamples', () => {
  it('merges examples that share the same therapy tool set', () => {
    const line =
      '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.';
    const a = {
      title: line,
      playbook: testClientTherapyPlaybook('p1', ['s1', 's2', 's3', 's4']),
    };
    const b = {
      title: `${line.slice(0, 20)}…`,
      playbook: testClientTherapyPlaybook('p2', ['t1', 's2', 's3', 's4']),
    };
    expect(clientTherapyTopicMergeKey(a)).toBe(clientTherapyTopicMergeKey(b));
    const merged = mergeSimilarClientTherapyExamples([a, b]);
    expect(merged).toHaveLength(1);
  });
});

describe('buildScenesForPracticeTopic', () => {
  it('gives different default scenes for different topic titles', () => {
    const exA = {
      title: '감정·관계 한 줄 붙이기',
      playbook: testClientTherapyPlaybook('p', ['a', 'b', 'c', 'd']),
    };
    const exB = {
      title: '거절·선 긋기 한 문장 리허설',
      playbook: testClientTherapyPlaybook('p', ['a', 'b', 'c', 'd']),
    };
    const scenesA = collectClientTherapyDialogueSceneTopics(exA)[0].scenes;
    const scenesB = collectClientTherapyDialogueSceneTopics(exB)[0].scenes;
    expect(scenesA).toHaveLength(3);
    expect(scenesB).toHaveLength(3);
    const keysA = new Set(scenesA.map(dialogueSceneDedupeKey));
    const keysB = new Set(scenesB.map(dialogueSceneDedupeKey));
    expect(keysA.size).toBe(3);
    expect(keysB.size).toBe(3);
    expect([...keysA].some((k) => keysB.has(k))).toBe(false);
  });

  it('builds playbook-based scenes for merged multi-tool topic', () => {
    const example = {
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: testClientTherapyPlaybook('웃음 회복 연습', [
        'step-1',
        'step-2',
        'step-3',
        'step-4',
      ]),
    };
    const scenes = buildScenesForPracticeTopic(example);
    expect(scenes.join('\n')).toContain('step-2');
  });
});