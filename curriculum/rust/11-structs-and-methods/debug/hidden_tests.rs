    #[test]
    fn range_covers_positive_and_negative_values() {
        let mut stats = Stats::new();
        assert_eq!(stats.range(), None);
        stats.record(5);
        stats.record(9);
        stats.record(7);
        assert_eq!(stats.range(), Some((5, 9)));
        let mut cold = Stats::default();
        cold.record(-4);
        cold.record(-12);
        assert_eq!(cold.range(), Some((-12, -4)), "Stats::default() must behave like Stats::new()");
    }

    #[test]
    fn summary_and_report() {
        let mut stats = Stats::new();
        assert_eq!(stats.report(), "[stats] n=0");
        for value in [1, 3, 9] {
            stats.record(value);
        }
        assert_eq!(stats.summary(), "n=3 min=1 max=9 mean=4.33");
        assert_eq!(stats.report(), "[stats] n=3 min=1 max=9 mean=4.33");
        assert_eq!(stats.count(), 3, "stats must still be usable after a summary");
    }

    #[test]
    fn recorder_updates_its_own_stats() {
        let mut recorder = Recorder::default();
        recorder.push(10);
        recorder.push(20);
        assert_eq!(recorder.history, vec![10, 20]);
        assert_eq!(recorder.stats.count(), 2);
        assert_eq!(recorder.stats.range(), Some((10, 20)));
    }
