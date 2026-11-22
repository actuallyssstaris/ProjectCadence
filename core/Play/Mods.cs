// Mod values follow osu!'s osu ruleset mods (https://github.com/ppy/osu), MIT licence.

using System;
using Osu5.Beatmaps;

namespace Osu5.Play
{
    // same bits as OSU5_MOD_* in host/include/osu5.h
    [Flags]
    public enum Mods
    {
        None = 0,
        Auto = 1,
        NoFail = 2,
        Hidden = 4,
        HardRock = 8,
        Easy = 16,
        DoubleTime = 32,
        HalfTime = 64,
        SuddenDeath = 128,
        Perfect = 256,
        Flashlight = 512,
        Nightcore = 1024,  // DoubleTime with the pitch going up; the host sets DoubleTime with it
        Daycore = 2048,    // HalfTime, pitch down; same
        Relax = 4096,
        Autopilot = 8192,
        SpunOut = 16384,
        Mirror = 32768,
    }

    public static class ModRules
    {
        // Difficulty Adjust (negative: the map's own) and a custom speed for DT / HT
        public static float CsOverride = -1, ArOverride = -1, OdOverride = -1, HpOverride = -1;
        public static double CustomRate;

        // the star worker rates maps with other settings than the game is
        // playing with; these stay on its own thread
        [ThreadStatic] static bool own;
        [ThreadStatic] static float ownCs, ownAr, ownOd, ownHp;
        [ThreadStatic] static double ownRate;

        public static void UseOwn(float cs, float ar, float od, float hp, double rate)
        {
            own = true;
            ownCs = cs;
            ownAr = ar;
            ownOd = od;
            ownHp = hp;
            ownRate = rate;
        }

        public static void UseShared() => own = false;

        public static void ApplyToDifficulty(BeatmapDifficulty d, Mods mods)
        {
            applyEasyHard(d, mods);
            float cs = own ? ownCs : CsOverride, ar = own ? ownAr : ArOverride;
            float od = own ? ownOd : OdOverride, hp = own ? ownHp : HpOverride;
            if (cs >= 0) d.CircleSize = cs;
            if (ar >= 0) d.ApproachRate = ar;
            if (od >= 0) d.OverallDifficulty = od;
            if (hp >= 0) d.DrainRate = hp;
        }

        static void applyEasyHard(BeatmapDifficulty d, Mods mods)
        {
            if ((mods & Mods.Easy) != 0)
            {
                d.CircleSize *= 0.5f;
                d.ApproachRate *= 0.5f;
                d.OverallDifficulty *= 0.5f;
                d.DrainRate *= 0.5f;
            }

            if ((mods & Mods.HardRock) != 0)
            {
                d.CircleSize = Math.Min(d.CircleSize * 1.3f, 10);
                d.ApproachRate = Math.Min(d.ApproachRate * 1.4f, 10);
                d.OverallDifficulty = Math.Min(d.OverallDifficulty * 1.4f, 10);
                d.DrainRate = Math.Min(d.DrainRate * 1.4f, 10);
            }
        }

        public static double ScoreMultiplier(Mods mods)
        {
            double m = 1;
            if ((mods & Mods.NoFail) != 0) m *= 0.5;
            if ((mods & Mods.Easy) != 0) m *= 0.5;
            if ((mods & Mods.HalfTime) != 0) m *= 0.3;
            if ((mods & Mods.Hidden) != 0) m *= 1.06;
            if ((mods & Mods.HardRock) != 0) m *= 1.06;
            if ((mods & Mods.DoubleTime) != 0) m *= 1.12;
            if ((mods & Mods.Flashlight) != 0) m *= 1.12;
            if ((mods & (Mods.Relax | Mods.Autopilot)) != 0) m *= 0.1;
            if ((mods & Mods.SpunOut) != 0) m *= 0.9;
            return m;
        }

        public static double Rate(Mods mods)
        {
            if ((mods & (Mods.DoubleTime | Mods.HalfTime)) == 0)
                return 1;
            double custom = own ? ownRate : CustomRate;
            if (custom > 0)
                return custom;
            return (mods & Mods.DoubleTime) != 0 ? 1.5 : 0.75;
        }
    }
}
