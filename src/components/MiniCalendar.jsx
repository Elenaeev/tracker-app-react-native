
import { useState } from 'react';
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons/faCalendar';
import AppText from './AppText'

import { Colors } from '../constants/theme';

export default function MiniCalendar({ date, setDate }) {
	const [showPicker, setShowPicker] = useState(false);

	function getWeek(selectedDate) {
		const monday = new Date(selectedDate);
		const day = monday.getDay();
		const daysFromMonday = (day + 6) % 7;

		monday.setDate(monday.getDate() - daysFromMonday);

		return Array.from({ length: 7 }, (_, i) => {
		const d = new Date(monday);
		d.setDate(monday.getDate() + i);
		return d;
		});
	}

	function isSameDay(a, b) {
		return (
		a.getFullYear() === b.getFullYear() &&
		a.getMonth() === b.getMonth() &&
		a.getDate() === b.getDate()
		);
	}

	const week = getWeek(date);

	return (
		<View style={styles.container}>
		{week.map((day) => {
			const selected = isSameDay(day, date);

			return (
			<TouchableOpacity
				key={day.toISOString().slice(0, 10)}
				style={styles.dayColumn}
				onPress={() => setDate(day)}
				activeOpacity={0.7}
			>
				<AppText style={styles.dayLetter}>
				{day.toLocaleDateString('en-GB', {
					weekday: 'narrow',
				})}
				</AppText>

				<View
				style={[
					styles.dayCircle,
					selected && styles.selectedCircle,
				]}
				>
				<AppText
					style={[
					styles.dayNumber,
					selected && styles.selectedNumber,
					]}
				>
					{day.getDate()}
				</AppText>
				</View>
			</TouchableOpacity>
			);
		})}

		<TouchableOpacity
			style={styles.calendarButton}
			onPress={() => setShowPicker(true)}
			accessibilityLabel="Choose date"
		>
			<FontAwesomeIcon
			icon="calendar"
			size={26}
			color={Colors.secondary}
			/>
		</TouchableOpacity>

		{showPicker && (
			<DateTimePicker
			value={date}
			mode="date"
			display="default"
			onValueChange={(event, selectedDate) => {
				if (selectedDate) {
					setDate(selectedDate);
					setShowPicker(false);
				}
			}}
			onDismiss={() => {
				setShowPicker(false);
			}}
			/>
		)}
		</View>
	);
	}

	const styles = StyleSheet.create({
	container: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		padding: 16
	},
	dayColumn: {
		flex: 1,
		alignItems: 'center',
	},
	dayLetter: {
		fontSize: 13,
		color: '#9CA3AF',
		marginBottom: 8,
	},
	dayCircle: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: 'center',
		justifyContent: 'center',
	},
	selectedCircle: {
		backgroundColor: Colors.secondary,
		borderRadius: 20
	},
	dayNumber: {
		fontSize: 15,
		color: '#111827',
	},
	selectedNumber: {
		color: 'white',
		fontWeight: '700',
	},
	calendarButton: {
		width: 36,
		height: 48,
		alignItems: 'center',
		justifyContent: 'center',
		marginLeft: 4,
	},
});
