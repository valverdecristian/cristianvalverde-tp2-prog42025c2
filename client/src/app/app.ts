import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';
import { ModalConfirmacionComponent } from './components/modal-confirmacion/modal-confirmacion';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, ModalConfirmacionComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('client');
}
