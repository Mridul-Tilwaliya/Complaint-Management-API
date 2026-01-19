export class DateUtil {
  // Calculate minutes between two dates
  static getMinutesDifference(start: Date, end: Date = new Date()): number {
    const diffMs = end.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60));
  }

  // Calculate hours between two dates
  static getHoursDifference(start: Date, end: Date = new Date()): number {
    return Math.floor(this.getMinutesDifference(start, end) / 60);
  }

  // Calculate days between two dates
  static getDaysDifference(start: Date, end: Date = new Date()): number {
    return Math.floor(this.getHoursDifference(start, end) / 24);
  }

  // Check if duration has passed since a date
  static hasElapsed(since: Date, hours: number): boolean {
    const hoursPassed = this.getHoursDifference(since);
    return hoursPassed >= hours;
  }
}