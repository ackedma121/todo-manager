"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SIMPLE_COUNTERS = exports.EMPTY_SIMPLE_COUNTER = void 0;
const simple_counter_model_1 = require("./simple-counter.model");
exports.EMPTY_SIMPLE_COUNTER = {
    id: '',
    // basic cfg
    title: '',
    isEnabled: false,
    icon: null,
    type: simple_counter_model_1.SimpleCounterType.ClickCounter,
    // dynamic
    countOnDay: {},
    isOn: false,
    isTrackStreaks: true,
    streakMinValue: 1,
    streakMode: 'specific-days',
    // eslint-disable-next-line @typescript-eslint/naming-convention
    streakWeekDays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: false, 0: false },
};
exports.DEFAULT_SIMPLE_COUNTERS = [
    {
        ...exports.EMPTY_SIMPLE_COUNTER,
        id: 'STANDING_DESK_ID',
        title: 'Standing Desk Timer',
        type: simple_counter_model_1.SimpleCounterType.StopWatch,
        icon: 'directions_walk',
        isTrackStreaks: true,
        streakMinValue: 30 * 60 * 1000,
    },
    {
        ...exports.EMPTY_SIMPLE_COUNTER,
        id: 'COFFEE_COUNTER',
        title: 'Coffee Counter',
        type: simple_counter_model_1.SimpleCounterType.ClickCounter,
        icon: 'free_breakfast',
        isTrackStreaks: false,
        streakMinValue: 2,
    },
    {
        ...exports.EMPTY_SIMPLE_COUNTER,
        id: 'STRETCHING_COUNTER',
        title: 'Stretching Counter',
        type: simple_counter_model_1.SimpleCounterType.RepeatedCountdownReminder,
        icon: 'fitness_center',
        countdownDuration: 30 * 60 * 1000,
        isTrackStreaks: true,
        streakMinValue: 8,
    },
];
//# sourceMappingURL=simple-counter.const.js.map