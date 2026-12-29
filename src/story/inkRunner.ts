import { Story } from 'inkjs';
import storyJson from '../generated/story.ink.json';
import { BattleKind } from '../battle/battleScene';
import { MinigameId } from '../minigames/types';

export interface StoryLine {
  text: string;
  speaker: string;
  expr: string;
  voice: string;
  sfx?: string;
  bgm?: string;
  fx?: string;
  screen?: string;
  zone?: string;
  cutscene?: string;
  keepsake?: string;
  battle?: BattleKind;
  minigame?: MinigameId;
  items?: string[];
  pauseMs: number;
}

export interface StoryChoice {
  index: number;
  text: string;
}

export class InkRunner {
  public story: Story;

  constructor() {
    this.story = new Story(storyJson);
  }

  public getVar<T = unknown>(name: string): T {
    return this.story.variablesState[name] as T;
  }

  public setVar(name: string, val: unknown): void {
    this.story.variablesState[name] = val;
  }

  public jumpToKnot(knot: string): void {
    this.story.ChoosePathString(knot);
  }

  public stepLine(): StoryLine | null {
    if (!this.story.canContinue) return null;
    const text = (this.story.Continue() ?? '').trim();
    const tags = this.story.currentTags || [];

    const line: StoryLine = {
      text,
      speaker: 'narrador',
      expr: 'none',
      voice: 'narrador',
      pauseMs: 0,
    };

    for (const raw of tags) {
      const idx = raw.indexOf(':');
      if (idx === -1) continue;
      const key = raw.slice(0, idx).trim();
      const val = raw.slice(idx + 1).trim();
      if (key === 'speaker') line.speaker = val;
      else if (key === 'expr') line.expr = val;
      else if (key === 'voice') line.voice = val;
      else if (key === 'sfx') line.sfx = val;
      else if (key === 'bgm') line.bgm = val;
      else if (key === 'fx') line.fx = val;
      else if (key === 'screen') line.screen = val;
      else if (key === 'zone') line.zone = val;
      else if (key === 'cutscene') line.cutscene = val;
      else if (key === 'keepsake') line.keepsake = val;
      else if (key === 'battle') line.battle = val as BattleKind;
      else if (key === 'minigame') line.minigame = val as MinigameId;
      else if (key === 'item') {
        if (!line.items) line.items = [];
        line.items.push(val);
      }
      else if (key === 'pause') line.pauseMs = Number(val) || 0;
    }

    if (
      !line.text &&
      !line.screen &&
      !line.fx &&
      !line.sfx &&
      !line.bgm &&
      !line.zone &&
      !line.battle &&
      !line.minigame &&
      !line.cutscene &&
      !line.keepsake &&
      !(line.items && line.items.length > 0)
    ) {
      return this.stepLine();
    }
    return line;
  }

  public getChoices(): StoryChoice[] {
    return this.story.currentChoices.map((c, index) => ({ index, text: c.text }));
  }

  public choose(index: number): void {
    this.story.ChooseChoiceIndex(index);
  }
}
